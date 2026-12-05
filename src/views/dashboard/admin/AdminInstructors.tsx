"use client";

import { useState } from "react";
import { Pencil, Plus, Power } from "lucide-react";
import type { Instructor } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useToast } from "@/contexts/ToastContext";
import { getCourseStudents, getInstructorCourses } from "@/data/selectors";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import DataTable from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import Avatar from "@/components/ui/Avatar";
import Toolbar, { SearchInput } from "@/components/ui/Toolbar";
import StatusFilter from "@/components/ui/StatusFilter";
import InstructorForm from "@/components/forms/InstructorForm";

export default function AdminInstructors() {
  const { data, saveInstructor } = usePlatform();
  const showToast = useToast();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<Instructor | "new" | null>(null);

  const rows = data.instructors.filter(
    (i) => (status === "all" || i.status === status) && `${i.fullName} ${i.email} ${i.specialty}`.toLowerCase().includes(search.toLowerCase()),
  );

  async function toggleStatus(instructor: Instructor) {
    const { id, joinedAt, password, ...rest } = instructor;
    void joinedAt;
    void password;
    const next = instructor.status === "active" ? "inactive" : "active";
    await saveInstructor({ ...rest, status: next }, id);
    showToast(`Instructor ${next === "active" ? "activated" : "deactivated"}`);
  }

  return (
    <div>
      <PageHeader
        title="Instructors"
        description="Manage instructor accounts and course assignments."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setEditing("new")}>
            Add instructor
          </Button>
        }
      />

      <Toolbar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search instructors" />
        <StatusFilter
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "all", label: "All" },
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
          ]}
        />
      </Toolbar>

      <DataTable
        rows={rows}
        rowKey={(row) => row.id}
        emptyTitle="No instructors found"
        columns={[
          {
            header: "Instructor",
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
          { header: "Specialty", cell: (row) => row.specialty },
          {
            header: "Assigned courses",
            className: "max-w-xs",
            cell: (row) => {
              const courses = getInstructorCourses(data, row.id);
              return courses.length ? (
                <div className="flex flex-wrap gap-1">
                  {courses.map((c) => (
                    <span key={c.id} className="rounded-full bg-greenx/10 px-2 py-0.5 text-xs font-medium text-greenx">
                      {c.title}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-muted-foreground">None</span>
              );
            },
          },
          { header: "Students", cell: (row) => getInstructorCourses(data, row.id).reduce((sum, c) => sum + getCourseStudents(data, c.id).length, 0) },
          { header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
          {
            header: "",
            className: "text-right",
            cell: (row) => (
              <div className="flex justify-end gap-1">
                <IconButton label="Edit" onClick={() => setEditing(row)}>
                  <Pencil className="size-4" />
                </IconButton>
                <IconButton label={row.status === "active" ? "Deactivate" : "Activate"} danger={row.status === "active"} onClick={() => toggleStatus(row)}>
                  <Power className="size-4" />
                </IconButton>
              </div>
            ),
          },
        ]}
      />

      {editing && <InstructorForm key={editing === "new" ? "new" : editing.id} instructor={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
