"use client";

import { useState } from "react";
import Link from "next/link";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { findById, getStudentEnrollments } from "@/data/selectors";
import type { Enrollment } from "@/data/types";
import { formatDate } from "@/lib/format";
import PageHeader from "@/components/ui/PageHeader";
import StatusFilter from "@/components/ui/StatusFilter";
import DataTable from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

const statusTabs = ["all", "pending", "approved", "rejected", "completed", "cancelled"];

export default function StudentEnrollments() {
  const { data, changeEnrollmentStatus } = usePlatform();
  const { user } = useAuth();
  const showToast = useToast();
  const [tab, setTab] = useState("all");
  const [toCancel, setToCancel] = useState<Enrollment | null>(null);
  if (!user) return null;

  const enrollments = getStudentEnrollments(data, user.id).sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));
  const rows = enrollments.filter((e) => tab === "all" || e.status === tab);

  return (
    <div>
      <PageHeader
        title="My Enrollments"
        description="Every course request you sent and its status. Only approved enrollments give access to a course."
        actions={<Button href="/courses">Browse courses</Button>}
      />

      <StatusFilter
        className="mb-5"
        label="Enrollment status"
        value={tab}
        onChange={setTab}
        options={statusTabs.map((status) => ({ value: status, count: status === "all" ? enrollments.length : enrollments.filter((e) => e.status === status).length }))}
      />

      <DataTable
        rows={rows}
        rowKey={(row) => row.id}
        emptyTitle="No enrollment requests"
        emptyMessage="Open a course from the catalog and click Enroll Now to send a request."
        columns={[
          {
            header: "Course",
            cell: (row) => (
              <Link href={`/courses/${row.courseId}`} className="font-semibold text-neutral-900 no-underline hover:text-greenx">
                {findById(data.courses, row.courseId)?.title}
              </Link>
            ),
          },
          { header: "Requested", cell: (row) => formatDate(row.requestedAt) },
          { header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
          {
            header: "Details",
            className: "max-w-xs",
            cell: (row) =>
              row.status === "rejected" ? (
                <span className="text-red-700">Reason: {row.rejectionReason || "No reason given"}</span>
              ) : row.status === "approved" ? (
                <Link href={`/dashboard/student/courses/${row.courseId}`} className="font-medium text-greenx">
                  Open course
                </Link>
              ) : row.decidedAt ? (
                <span className="text-muted-foreground">Updated {formatDate(row.decidedAt)}</span>
              ) : (
                <span className="text-muted-foreground">Waiting for review</span>
              ),
          },
          {
            header: "",
            className: "text-right",
            cell: (row) =>
              row.status === "pending" && (
                <Button size="sm" variant="ghost" onClick={() => setToCancel(row)}>
                  Cancel request
                </Button>
              ),
          },
        ]}
      />

      <ConfirmDialog
        open={!!toCancel}
        onClose={() => setToCancel(null)}
        title="Cancel this request?"
        message="Your enrollment request will be cancelled. You can send a new one later."
        confirmLabel="Cancel request"
        onConfirm={async () => {
          // Real null check: the React Compiler reads what this callback uses during render
          if (!toCancel) return;
          await changeEnrollmentStatus(toCancel.id, "cancelled");
          showToast("Enrollment request cancelled");
        }}
      />
    </div>
  );
}
