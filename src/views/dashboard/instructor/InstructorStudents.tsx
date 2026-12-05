"use client";

import { useState } from "react";
import type { Enrollment } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { findById, getAttendanceStats, getInstructorCourses } from "@/data/selectors";
import { formatDate } from "@/lib/format";
import PageHeader from "@/components/ui/PageHeader";
import DataTable from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Toolbar, { FilterSelect, SearchInput } from "@/components/ui/Toolbar";
import StatusFilter from "@/components/ui/StatusFilter";
import RejectEnrollmentDialog from "@/components/forms/RejectEnrollmentDialog";

export default function InstructorStudents() {
  const { data, changeEnrollmentStatus } = usePlatform();
  const { user } = useAuth();
  const showToast = useToast();
  const [search, setSearch] = useState("");
  const [courseId, setCourseId] = useState("all");
  const [status, setStatus] = useState("approved");
  const [rejecting, setRejecting] = useState<Enrollment | null>(null);
  if (!user) return null;

  const courses = getInstructorCourses(data, user.id);
  // Instructors approve only if the admin enabled this permission in Settings
  const canApprove = data.settings.instructorsCanApprove;

  const rows = data.enrollments.filter((e) => {
    const student = findById(data.students, e.studentId);
    return (
      courses.some((c) => c.id === e.courseId) &&
      (courseId === "all" || e.courseId === courseId) &&
      (status === "all" || e.status === status) &&
      `${student?.fullName} ${student?.email}`.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div>
      <PageHeader
        title="My Students"
        description={
          canApprove
            ? "Students enrolled in your courses. You are allowed to review pending requests."
            : "Students enrolled in your courses. Enrollment requests are reviewed by the administration."
        }
      />

      <Toolbar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search students" />
        <FilterSelect label="Course" value={courseId} onChange={setCourseId} options={[{ value: "all", label: "All my courses" }, ...courses.map((c) => ({ value: c.id, label: c.title }))]} />
        <StatusFilter
          label="Enrollment status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "all", label: "All" },
            { value: "approved", label: "Approved" },
            { value: "pending", label: "Pending" },
            { value: "completed", label: "Completed" },
            { value: "rejected", label: "Rejected" },
            { value: "cancelled", label: "Cancelled" },
          ]}
        />
      </Toolbar>

      <DataTable
        rows={rows}
        rowKey={(row) => row.id}
        emptyTitle="No students found"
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
          { header: "Enrollment", cell: (row) => <StatusBadge status={row.status} /> },
          { header: "Since", cell: (row) => formatDate(row.decidedAt ?? row.requestedAt) },
          {
            header: "Attendance",
            cell: (row) => {
              const sessionIds = data.sessions.filter((s) => s.courseId === row.courseId).map((s) => s.id);
              const stats = getAttendanceStats(data.attendance.filter((a) => a.studentId === row.studentId && sessionIds.includes(a.sessionId)));
              return stats.total ? `${stats.rate}%` : "—";
            },
          },
          {
            header: "",
            className: "text-right",
            cell: (row) =>
              canApprove &&
              row.status === "pending" && (
                <div className="flex justify-end gap-2">
                  <Button
                    size="sm"
                    onClick={async () => {
                      await changeEnrollmentStatus(row.id, "approved");
                      showToast("Enrollment approved");
                    }}
                  >
                    Approve
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setRejecting(row)}>
                    Reject
                  </Button>
                </div>
              ),
          },
        ]}
      />

      {rejecting && <RejectEnrollmentDialog enrollment={rejecting} onClose={() => setRejecting(null)} />}
    </div>
  );
}
