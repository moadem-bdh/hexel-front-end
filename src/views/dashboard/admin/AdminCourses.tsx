"use client";

import { useState } from "react";
import Image from "next/image";
import { Archive, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import type { Course } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useToast } from "@/contexts/ToastContext";
import { findById, getCourseStudents } from "@/data/selectors";
import { formatCurrency } from "@/lib/format";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import DataTable from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Toolbar, { SearchInput } from "@/components/ui/Toolbar";
import StatusFilter from "@/components/ui/StatusFilter";
import CourseForm from "@/components/forms/CourseForm";

export default function AdminCourses() {
  const { data, saveCourse, deleteCourse } = usePlatform();
  const showToast = useToast();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<Course | "new" | null>(null);
  const [toDelete, setToDelete] = useState<Course | null>(null);

  const rows = data.courses.filter(
    (c) => (status === "all" || c.status === status) && `${c.title} ${c.category}`.toLowerCase().includes(search.toLowerCase()),
  );

  async function update(course: Course, patch: Partial<Course>, message: string) {
    const { id, createdAt, ...rest } = course;
    void createdAt;
    await saveCourse({ ...rest, ...patch }, id);
    showToast(message);
  }

  const enrollmentCount = (courseId: string) => data.enrollments.filter((e) => e.courseId === courseId).length;

  return (
    <div>
      <PageHeader
        title="Courses"
        description="Create, publish and organize the training catalog."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setEditing("new")}>
            New course
          </Button>
        }
      />

      <Toolbar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search courses" />
        <StatusFilter
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "all", label: "All" },
            { value: "published", label: "Published" },
            { value: "draft", label: "Draft" },
            { value: "archived", label: "Archived" },
          ]}
        />
      </Toolbar>

      <DataTable
        rows={rows}
        rowKey={(row) => row.id}
        emptyTitle="No courses"
        columns={[
          {
            header: "Course",
            cell: (row) => (
              <div className="flex items-center gap-3">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-lg">
                  <Image src={row.image} alt="" fill sizes="48px" className="object-cover" />
                </div>
                <div>
                  <p className="font-semibold text-neutral-900">{row.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {row.category} · {row.duration} · {row.modules.length} modules
                  </p>
                </div>
              </div>
            ),
          },
          { header: "Instructor", cell: (row) => findById(data.instructors, row.instructorId)?.fullName ?? <span className="text-red-600">Unassigned</span> },
          { header: "Price", cell: (row) => formatCurrency(row.price) },
          { header: "Students", cell: (row) => `${getCourseStudents(data, row.id).length} / ${row.capacity}` },
          { header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
          {
            header: "Enrollment",
            cell: (row) => (
              <button
                type="button"
                onClick={() => update(row, { enrollmentOpen: !row.enrollmentOpen }, row.enrollmentOpen ? "Enrollment closed" : "Enrollment opened")}
                className="cursor-pointer"
                title="Toggle enrollment availability"
              >
                <StatusBadge status={row.enrollmentOpen ? "open" : "closed"} label={row.enrollmentOpen ? "Open" : "Closed"} />
              </button>
            ),
          },
          {
            header: "",
            className: "text-right",
            cell: (row) => (
              <div className="flex justify-end gap-1">
                <IconButton label="Edit" onClick={() => setEditing(row)}>
                  <Pencil className="size-4" />
                </IconButton>
                {row.status === "published" ? (
                  <IconButton label="Unpublish" onClick={() => update(row, { status: "draft" }, "Course unpublished")}>
                    <EyeOff className="size-4" />
                  </IconButton>
                ) : (
                  <IconButton label="Publish" onClick={() => update(row, { status: "published" }, "Course published")}>
                    <Eye className="size-4" />
                  </IconButton>
                )}
                {row.status !== "archived" && (
                  <IconButton label="Archive" onClick={() => update(row, { status: "archived", enrollmentOpen: false }, "Course archived")}>
                    <Archive className="size-4" />
                  </IconButton>
                )}
                <IconButton label="Delete" danger onClick={() => setToDelete(row)}>
                  <Trash2 className="size-4" />
                </IconButton>
              </div>
            ),
          },
        ]}
      />

      {editing && <CourseForm key={editing === "new" ? "new" : editing.id} course={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete this course?"
        message={
          toDelete && enrollmentCount(toDelete.id) > 0
            ? `"${toDelete.title}" has ${enrollmentCount(toDelete.id)} enrollment records. Consider archiving it instead. Delete anyway?`
            : `"${toDelete?.title}" will be permanently deleted.`
        }
        onConfirm={async () => {
          // Real null check: the React Compiler reads what this callback uses during render
          if (!toDelete) return;
          await deleteCourse(toDelete.id);
          showToast("Course deleted");
        }}
      />
    </div>
  );
}
