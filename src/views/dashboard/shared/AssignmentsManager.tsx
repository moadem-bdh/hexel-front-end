"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Assignment } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth, dashboardHome } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import useStaffCourses from "@/hooks/useStaffCourses";
import { findById, getCourseStudents, getModuleTitle } from "@/data/selectors";
import { formatDate, todayString } from "@/lib/format";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import DataTable from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Toolbar, { FilterSelect, SearchInput } from "@/components/ui/Toolbar";
import AssignmentForm from "@/components/forms/AssignmentForm";

export default function AssignmentsManager() {
  const { data, deleteAssignment } = usePlatform();
  const { role } = useAuth();
  const showToast = useToast();
  const courses = useStaffCourses();
  const [search, setSearch] = useState("");
  const [courseId, setCourseId] = useState("all");
  const [editing, setEditing] = useState<Assignment | "new" | null>(null);
  const [toDelete, setToDelete] = useState<Assignment | null>(null);

  const rows = data.assignments
    .filter(
      (a) =>
        courses.some((c) => c.id === a.courseId) &&
        (courseId === "all" || a.courseId === courseId) &&
        a.title.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate));

  return (
    <div>
      <PageHeader
        title="Assignments"
        description="Assignments are visible to students with an approved enrollment in the course."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setEditing("new")} disabled={courses.length === 0}>
            New assignment
          </Button>
        }
      />

      <Toolbar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search assignments" />
        <FilterSelect label="Course" value={courseId} onChange={setCourseId} options={[{ value: "all", label: "All courses" }, ...courses.map((c) => ({ value: c.id, label: c.title }))]} />
      </Toolbar>

      <DataTable
        rows={rows}
        rowKey={(row) => row.id}
        emptyTitle="No assignments"
        columns={[
          {
            header: "Assignment",
            cell: (row) => (
              <div>
                <p className="font-semibold text-neutral-900">{row.title}</p>
                <p className="text-xs text-muted-foreground">{getModuleTitle(data, row.courseId, row.moduleId)}</p>
              </div>
            ),
          },
          { header: "Course", cell: (row) => findById(data.courses, row.courseId)?.title },
          {
            header: "Deadline",
            cell: (row) => (
              <div className="flex items-center gap-2">
                {formatDate(row.dueDate)}
                {row.dueDate < todayString() && <StatusBadge status="closed" label="Past" />}
              </div>
            ),
          },
          {
            header: "Submissions",
            cell: (row) => {
              const count = data.submissions.filter((s) => s.assignmentId === row.id).length;
              const total = getCourseStudents(data, row.courseId).length;
              return (
                <Link href={`${dashboardHome[role!]}/submissions?assignment=${row.id}`} className="font-medium text-greenx">
                  {count} / {total}
                </Link>
              );
            },
          },
          {
            header: "",
            className: "text-right",
            cell: (row) => (
              <div className="flex justify-end gap-1">
                <IconButton label="Edit" onClick={() => setEditing(row)}>
                  <Pencil className="size-4" />
                </IconButton>
                <IconButton label="Delete" danger onClick={() => setToDelete(row)}>
                  <Trash2 className="size-4" />
                </IconButton>
              </div>
            ),
          },
        ]}
      />

      {editing && <AssignmentForm key={editing === "new" ? "new" : editing.id} courses={courses} assignment={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete this assignment?"
        message={`"${toDelete?.title}" and all its submissions will be deleted.`}
        onConfirm={async () => {
          // Real null check: the React Compiler reads what this callback uses during render
          if (!toDelete) return;
          await deleteAssignment(toDelete.id);
          showToast("Assignment deleted");
        }}
      />
    </div>
  );
}
