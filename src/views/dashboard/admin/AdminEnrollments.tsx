"use client";

import { useState } from "react";
import type { Enrollment, EnrollmentStatus } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useToast } from "@/contexts/ToastContext";
import { findById, getStudentEnrollments } from "@/data/selectors";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Tabs from "@/components/ui/Tabs";
import DataTable from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import Avatar from "@/components/ui/Avatar";
import Modal from "@/components/ui/Modal";
import { Select } from "@/components/ui/Field";
import Toolbar, { FilterSelect, SearchInput } from "@/components/ui/Toolbar";
import RejectEnrollmentDialog from "@/components/forms/RejectEnrollmentDialog";

const statuses: EnrollmentStatus[] = ["pending", "approved", "rejected", "cancelled", "completed"];

function EnrollmentDetails({ enrollment, onClose, onReject }: { enrollment: Enrollment; onClose: () => void; onReject: () => void }) {
  const { data, changeEnrollmentStatus } = usePlatform();
  const showToast = useToast();
  const [loading, setLoading] = useState(false);
  const student = findById(data.students, enrollment.studentId);
  const course = findById(data.courses, enrollment.courseId);
  const others = getStudentEnrollments(data, enrollment.studentId).filter((e) => e.id !== enrollment.id);

  async function setStatus(status: EnrollmentStatus) {
    if (status === "rejected") return onReject();
    setLoading(true);
    await changeEnrollmentStatus(enrollment.id, status);
    setLoading(false);
    showToast(`Enrollment ${status}`);
    onClose();
  }

  return (
    <Modal open onClose={onClose} title="Enrollment request" size="lg">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">Student</p>
          <div className="flex items-center gap-3">
            <Avatar name={student?.fullName ?? "?"} />
            <div>
              <p className="font-semibold">{student?.fullName}</p>
              <p className="text-sm text-muted-foreground">{student?.email}</p>
            </div>
          </div>
          <p className="mt-2 text-sm text-neutral-600">{student?.phone}</p>
          <div className="mt-2"><StatusBadge status={student?.status ?? "inactive"} /></div>
        </div>
        <div className="rounded-xl border border-neutral-200 p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">Course</p>
          <p className="font-semibold">{course?.title}</p>
          <p className="text-sm text-muted-foreground">
            {findById(data.instructors, course?.instructorId)?.fullName} · {course?.schedule}
          </p>
          <p className="mt-2 text-sm">{course && formatCurrency(course.price)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Enrollment {course?.enrollmentOpen ? "open" : "closed"}</p>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-2 rounded-xl bg-neutral-50 p-4 text-sm sm:grid-cols-2">
        <div><dt className="text-muted-foreground">Status</dt><dd className="mt-0.5"><StatusBadge status={enrollment.status} /></dd></div>
        <div><dt className="text-muted-foreground">Requested</dt><dd>{formatDateTime(enrollment.requestedAt)}</dd></div>
        {enrollment.decidedAt && <div><dt className="text-muted-foreground">Last decision</dt><dd>{formatDateTime(enrollment.decidedAt)}</dd></div>}
        {enrollment.note && <div className="sm:col-span-2"><dt className="text-muted-foreground">Student message</dt><dd>&ldquo;{enrollment.note}&rdquo;</dd></div>}
        {enrollment.rejectionReason && <div className="sm:col-span-2"><dt className="text-muted-foreground">Rejection reason</dt><dd className="text-red-700">{enrollment.rejectionReason}</dd></div>}
      </dl>

      {others.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-sm font-semibold">Other enrollments of this student</p>
          <ul className="flex flex-wrap gap-2">
            {others.map((e) => (
              <li key={e.id} className="flex items-center gap-2 rounded-full border border-neutral-200 px-3 py-1 text-xs">
                {findById(data.courses, e.courseId)?.title}
                <StatusBadge status={e.status} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 border-t border-neutral-100 pt-4 sm:flex-row sm:items-end sm:justify-between">
        <Select
          name="status"
          label="Change status"
          value={enrollment.status}
          onChange={(e) => setStatus(e.target.value as EnrollmentStatus)}
          options={statuses.map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))}
          wrapperClassName="sm:w-56"
        />
        {enrollment.status === "pending" && (
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onReject}>
              Reject
            </Button>
            <Button loading={loading} onClick={() => setStatus("approved")}>
              Approve
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default function AdminEnrollments() {
  const { data, changeEnrollmentStatus } = usePlatform();
  const showToast = useToast();
  const [tab, setTab] = useState("pending");
  const [search, setSearch] = useState("");
  const [courseId, setCourseId] = useState("all");
  const [viewing, setViewing] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<Enrollment | null>(null);

  const filtered = data.enrollments.filter((e) => {
    const student = findById(data.students, e.studentId);
    const course = findById(data.courses, e.courseId);
    return (courseId === "all" || e.courseId === courseId) && `${student?.fullName} ${student?.email} ${course?.title}`.toLowerCase().includes(search.toLowerCase());
  });
  const rows = filtered.filter((e) => tab === "all" || e.status === tab).sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));
  // Read the latest version from state so the dialog updates after a change
  const viewingEnrollment = findById(data.enrollments, viewing ?? "");

  async function approve(enrollment: Enrollment) {
    await changeEnrollmentStatus(enrollment.id, "approved");
    showToast("Enrollment approved. The student can now access the course.");
  }

  return (
    <div>
      <PageHeader title="Enrollments" description="Review enrollment requests. Approving gives the student access to that course only." />

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={["all", ...statuses].map((s) => ({
          value: s,
          label: s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1),
          count: s === "all" ? filtered.length : filtered.filter((e) => e.status === s).length,
        }))}
      />
      <Toolbar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search student or course" />
        <FilterSelect label="Course" value={courseId} onChange={setCourseId} options={[{ value: "all", label: "All courses" }, ...data.courses.map((c) => ({ value: c.id, label: c.title }))]} />
      </Toolbar>

      <DataTable
        rows={rows}
        rowKey={(row) => row.id}
        emptyTitle="No enrollment requests"
        columns={[
          {
            header: "Student",
            cell: (row) => {
              const student = findById(data.students, row.studentId);
              return (
                <div className="flex items-center gap-3">
                  <Avatar name={student?.fullName ?? "?"} className="size-8" />
                  <div>
                    <p className="font-medium text-neutral-900">{student?.fullName}</p>
                    <p className="text-xs text-muted-foreground">{student?.email}</p>
                  </div>
                </div>
              );
            },
          },
          { header: "Course", cell: (row) => findById(data.courses, row.courseId)?.title },
          { header: "Requested", cell: (row) => formatDate(row.requestedAt) },
          { header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
          {
            header: "",
            className: "text-right",
            cell: (row) => (
              <div className="flex justify-end gap-2">
                {row.status === "pending" && (
                  <>
                    <Button size="sm" onClick={() => approve(row)}>
                      Approve
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => setRejecting(row)}>
                      Reject
                    </Button>
                  </>
                )}
                <Button size="sm" variant="ghost" onClick={() => setViewing(row.id)}>
                  Details
                </Button>
              </div>
            ),
          },
        ]}
      />

      {viewingEnrollment && !rejecting && (
        <EnrollmentDetails enrollment={viewingEnrollment} onClose={() => setViewing(null)} onReject={() => setRejecting(viewingEnrollment)} />
      )}
      {rejecting && (
        <RejectEnrollmentDialog
          enrollment={rejecting}
          onClose={() => {
            setRejecting(null);
            setViewing(null);
          }}
        />
      )}
    </div>
  );
}
