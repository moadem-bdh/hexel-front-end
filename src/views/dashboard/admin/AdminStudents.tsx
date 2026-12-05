"use client";

import { useState } from "react";
import type { AccountStatus, Student } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useToast } from "@/contexts/ToastContext";
import { findById, getApprovedCourseIds, getAttendanceStats, getStudentEnrollments } from "@/data/selectors";
import { formatCurrency, formatDate } from "@/lib/format";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import Avatar from "@/components/ui/Avatar";
import Modal from "@/components/ui/Modal";
import StatCard from "@/components/ui/StatCard";
import { Select } from "@/components/ui/Field";
import Toolbar, { FilterSelect, SearchInput } from "@/components/ui/Toolbar";
import StatusFilter from "@/components/ui/StatusFilter";
import { BookOpen, ClipboardCheck, CreditCard } from "lucide-react";

function StudentProfile({ student, onClose }: { student: Student; onClose: () => void }) {
  const { data, updateStudent } = usePlatform();
  const showToast = useToast();
  const enrollments = getStudentEnrollments(data, student.id);
  const activeCourses = getApprovedCourseIds(data, student.id);
  const attendance = getAttendanceStats(data.attendance.filter((a) => a.studentId === student.id));
  const payments = data.payments.filter((p) => p.studentId === student.id);
  const outstanding = payments.filter((p) => p.status !== "refunded").reduce((sum, p) => sum + (p.total - p.amountPaid), 0);

  async function changeStatus(status: AccountStatus) {
    await updateStudent(student.id, { status });
    showToast(`Account set to ${status}`);
  }

  return (
    <Modal open onClose={onClose} title={student.fullName} description={`${student.email} · ${student.phone}`} size="lg">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-sm text-muted-foreground">
            {student.city && `${student.city} · `}Joined {formatDate(student.joinedAt)}
          </div>
          <Select
            name="accountStatus"
            label="Account status"
            value={student.status}
            onChange={(e) => changeStatus(e.target.value as AccountStatus)}
            options={[
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
              { value: "suspended", label: "Suspended" },
            ]}
            wrapperClassName="sm:w-48"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard label="Active courses" value={activeCourses.length} icon={<BookOpen className="size-5" />} />
          <StatCard label="Attendance" value={`${attendance.rate}%`} icon={<ClipboardCheck className="size-5" />} hint={`${attendance.total} sessions`} />
          <StatCard label="Outstanding" value={formatCurrency(outstanding)} icon={<CreditCard className="size-5" />} />
        </div>

        <div>
          <p className="mb-2 font-rubik font-bold">Enrollment history</p>
          <DataTable
            rows={enrollments}
            rowKey={(row) => row.id}
            emptyTitle="No enrollments"
            columns={[
              { header: "Course", cell: (row) => findById(data.courses, row.courseId)?.title },
              { header: "Requested", cell: (row) => formatDate(row.requestedAt) },
              { header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
              { header: "Note", cell: (row) => <span className="text-xs text-muted-foreground">{row.rejectionReason ?? row.note ?? "—"}</span> },
            ]}
          />
        </div>

        <div>
          <p className="mb-2 font-rubik font-bold">Payments</p>
          <DataTable
            rows={payments}
            rowKey={(row) => row.id}
            emptyTitle="No payments"
            columns={[
              { header: "Course", cell: (row) => findById(data.courses, row.courseId)?.title },
              { header: "Paid", cell: (row) => `${formatCurrency(row.amountPaid)} / ${formatCurrency(row.total)}` },
              { header: "Method", cell: (row) => row.method },
              { header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
            ]}
          />
        </div>
      </div>
    </Modal>
  );
}

export default function AdminStudents() {
  const { data } = usePlatform();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [courseId, setCourseId] = useState("all");
  const [viewing, setViewing] = useState<string | null>(null);

  const rows = data.students.filter(
    (s) =>
      (status === "all" || s.status === status) &&
      (courseId === "all" || getApprovedCourseIds(data, s.id).includes(courseId)) &&
      `${s.fullName} ${s.email} ${s.phone}`.toLowerCase().includes(search.toLowerCase()),
  );
  const viewingStudent = findById(data.students, viewing ?? "");

  return (
    <div>
      <PageHeader title="Students" description={`${data.students.length} registered students.`} />

      <Toolbar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search name, email, phone" />
        <StatusFilter
          label="Account status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "all", label: "All" },
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
            { value: "suspended", label: "Suspended" },
          ]}
        />
        <FilterSelect label="Active in course" value={courseId} onChange={setCourseId} options={[{ value: "all", label: "Any course" }, ...data.courses.map((c) => ({ value: c.id, label: c.title }))]} />
      </Toolbar>

      <DataTable
        rows={rows}
        rowKey={(row) => row.id}
        emptyTitle="No students found"
        columns={[
          {
            header: "Student",
            cell: (row) => (
              <div className="flex items-center gap-3">
                <Avatar name={row.fullName} className="size-8" />
                <div>
                  <p className="font-medium text-neutral-900">{row.fullName}</p>
                  <p className="text-xs text-muted-foreground">{row.email}</p>
                </div>
              </div>
            ),
          },
          { header: "Phone", cell: (row) => row.phone },
          { header: "Active courses", cell: (row) => getApprovedCourseIds(data, row.id).length },
          { header: "Requests", cell: (row) => getStudentEnrollments(data, row.id).length },
          { header: "Joined", cell: (row) => formatDate(row.joinedAt) },
          { header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
          {
            header: "",
            className: "text-right",
            cell: (row) => (
              <Button size="sm" variant="ghost" onClick={() => setViewing(row.id)}>
                View profile
              </Button>
            ),
          },
        ]}
      />

      {viewingStudent && <StudentProfile student={viewingStudent} onClose={() => setViewing(null)} />}
    </div>
  );
}
