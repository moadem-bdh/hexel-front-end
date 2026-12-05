"use client";

import { useState } from "react";
import { FolderOpen, Pencil, Plus, Trash2 } from "lucide-react";
import type { Resource } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useToast } from "@/contexts/ToastContext";
import useStaffCourses from "@/hooks/useStaffCourses";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Toolbar, { FilterSelect, SearchInput } from "@/components/ui/Toolbar";
import StatusFilter from "@/components/ui/StatusFilter";
import ResourceItem, { resourceTypes } from "@/components/dashboard/ResourceItem";
import ResourceForm from "@/components/forms/ResourceForm";

// Learning resources organized by course and module (instructors + admins)
export default function ResourcesManager() {
  const { data, deleteResource } = usePlatform();
  const showToast = useToast();
  const courses = useStaffCourses();
  const [search, setSearch] = useState("");
  const [courseId, setCourseId] = useState("all");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<Resource | "new" | null>(null);
  const [toDelete, setToDelete] = useState<Resource | null>(null);

  const resources = data.resources.filter(
    (r) =>
      courses.some((c) => c.id === r.courseId) &&
      (courseId === "all" || r.courseId === courseId) &&
      (type === "all" || r.type === type) &&
      (status === "all" || r.status === status) &&
      r.title.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <PageHeader
        title="Learning Resources"
        description="Published resources are visible only to students with an approved enrollment in the course."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setEditing("new")} disabled={courses.length === 0}>
            Add resource
          </Button>
        }
      />

      <Toolbar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search resources" />
        <FilterSelect label="Course" value={courseId} onChange={setCourseId} options={[{ value: "all", label: "All courses" }, ...courses.map((c) => ({ value: c.id, label: c.title }))]} />
        <FilterSelect label="Type" value={type} onChange={setType} options={[{ value: "all", label: "All types" }, ...resourceTypes]} />
        <StatusFilter
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "all", label: "All" },
            { value: "published", label: "Published" },
            { value: "draft", label: "Draft" },
          ]}
        />
      </Toolbar>

      {resources.length === 0 ? (
        <EmptyState icon={<FolderOpen className="size-6" />} title="No resources found" />
      ) : (
        <div className="flex flex-col gap-8">
          {courses.map((course) => {
            const courseResources = resources.filter((r) => r.courseId === course.id);
            if (courseResources.length === 0) return null;
            return (
              <section key={course.id}>
                <h2 className="mb-3 font-rubik text-lg font-extrabold">{course.title}</h2>
                <div className="flex flex-col gap-5 border-l-2 border-greenx/20 pl-4">
                  {course.modules.map((module) => {
                    const moduleResources = courseResources.filter((r) => r.moduleId === module.id);
                    if (moduleResources.length === 0) return null;
                    return (
                      <div key={module.id}>
                        <h3 className="mb-2 text-sm font-semibold text-neutral-500">{module.title}</h3>
                        <div className="flex flex-col gap-2">
                          {moduleResources.map((resource) => (
                            <ResourceItem
                              key={resource.id}
                              resource={resource}
                              showStatus
                              actions={
                                <>
                                  <IconButton label="Edit" onClick={() => setEditing(resource)}>
                                    <Pencil className="size-4" />
                                  </IconButton>
                                  <IconButton label="Delete" danger onClick={() => setToDelete(resource)}>
                                    <Trash2 className="size-4" />
                                  </IconButton>
                                </>
                              }
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {editing && <ResourceForm key={editing === "new" ? "new" : editing.id} courses={courses} resource={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete this resource?"
        message={`"${toDelete?.title}" will be removed for every student.`}
        onConfirm={async () => {
          // Real null check: the React Compiler reads what this callback uses during render
          if (!toDelete) return;
          await deleteResource(toDelete.id);
          showToast("Resource deleted");
        }}
      />
    </div>
  );
}
