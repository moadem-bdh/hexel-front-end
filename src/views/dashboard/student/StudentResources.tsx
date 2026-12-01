"use client";

import { useState } from "react";
import { FolderOpen } from "lucide-react";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { findById, getApprovedCourseIds, getStudentResources } from "@/data/selectors";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import Toolbar, { FilterSelect, SearchInput } from "@/components/ui/Toolbar";
import ResourceItem, { resourceTypes } from "@/components/dashboard/ResourceItem";

export default function StudentResources() {
  const { data } = usePlatform();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [courseId, setCourseId] = useState("all");
  const [type, setType] = useState("all");
  if (!user) return null;

  // Published resources of approved courses only
  const resources = getStudentResources(data, user.id).filter(
    (r) =>
      (courseId === "all" || r.courseId === courseId) &&
      (type === "all" || r.type === type) &&
      `${r.title} ${r.description}`.toLowerCase().includes(search.toLowerCase()),
  );
  const courses = getApprovedCourseIds(data, user.id)
    .map((id) => findById(data.courses, id))
    .filter((course) => course !== undefined);

  return (
    <div>
      <PageHeader title="Learning Resources" description="Files and links shared in your approved courses, organized by course and module." />

      <Toolbar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search resources" />
        <FilterSelect label="Course" value={courseId} onChange={setCourseId} options={[{ value: "all", label: "All courses" }, ...courses.map((c) => ({ value: c.id, label: c.title }))]} />
        <FilterSelect label="Type" value={type} onChange={setType} options={[{ value: "all", label: "All types" }, ...resourceTypes]} />
      </Toolbar>

      {resources.length === 0 ? (
        <EmptyState icon={<FolderOpen className="size-6" />} title="No resources found" message="Resources appear here for courses you are approved in." />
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
                            <ResourceItem key={resource.id} resource={resource} />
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
    </div>
  );
}
