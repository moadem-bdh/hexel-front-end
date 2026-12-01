"use client";

import Image from "next/image";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { getCourseProgress, getCourseStudents, getInstructorCourses } from "@/data/selectors";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import ProgressBar from "@/components/ui/ProgressBar";
import StatusBadge from "@/components/ui/StatusBadge";

export default function InstructorCourses() {
  const { data } = usePlatform();
  const { user } = useAuth();
  if (!user) return null;

  // An instructor only sees the courses assigned to them
  const courses = getInstructorCourses(data, user.id);

  return (
    <div>
      <PageHeader title="My Courses" description="Courses assigned to you by the administration." />

      {courses.length === 0 ? (
        <EmptyState icon={<BookOpen className="size-6" />} title="No courses assigned yet" />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {courses.map((course) => {
            const stats = [
              { label: "Students", value: getCourseStudents(data, course.id).length },
              { label: "Pending", value: data.enrollments.filter((e) => e.courseId === course.id && e.status === "pending").length },
              { label: "Sessions", value: data.sessions.filter((s) => s.courseId === course.id).length },
              { label: "Resources", value: data.resources.filter((r) => r.courseId === course.id).length },
            ];
            return (
              <div key={course.id} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                <div className="relative h-32">
                  <Image src={course.image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-rubik text-lg font-bold">{course.title}</h2>
                      <p className="text-sm text-muted-foreground">{course.schedule}</p>
                    </div>
                    <StatusBadge status={course.status} />
                  </div>
                  <div className="my-4 grid grid-cols-4 gap-2 text-center">
                    {stats.map((stat) => (
                      <div key={stat.label} className="rounded-xl bg-neutral-50 py-2">
                        <p className="font-rubik text-lg font-extrabold text-greenx">{stat.value}</p>
                        <p className="text-[11px] text-muted-foreground">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                  <ProgressBar value={getCourseProgress(data, course.id)} label="Progress" />
                  <div className="mt-4 flex flex-wrap gap-3 text-sm font-medium">
                    <Link href="/dashboard/instructor/students" className="text-greenx">Students</Link>
                    <Link href="/dashboard/instructor/sessions" className="text-greenx">Sessions</Link>
                    <Link href="/dashboard/instructor/resources" className="text-greenx">Resources</Link>
                    {course.status === "published" && <Link href={`/courses/${course.id}`} className="text-greenx">Public page</Link>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
