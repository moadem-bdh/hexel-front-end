"use client";

import Image from "next/image";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { findById, getApprovedCourseIds, getCourseProgress } from "@/data/selectors";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import ProgressBar from "@/components/ui/ProgressBar";
import Button from "@/components/ui/Button";

export default function StudentCourses() {
  const { data } = usePlatform();
  const { user } = useAuth();
  if (!user) return null;

  // Only approved enrollments appear here
  const courses = getApprovedCourseIds(data, user.id)
    .map((id) => findById(data.courses, id))
    .filter((course) => course !== undefined);

  return (
    <div>
      <PageHeader title="My Courses" description="Courses you have been approved for." />

      {courses.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="size-6" />}
          title="No active courses"
          message="Courses appear here once an administrator approves your enrollment request."
          action={<Button href="/courses">Browse courses</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <Link
              key={course.id}
              href={`/dashboard/student/courses/${course.id}`}
              className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white no-underline shadow-sm transition-shadow hover:shadow-lg"
            >
              <div className="relative h-36">
                <Image src={course.image} alt="" fill sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover" />
              </div>
              <div className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-greenx">{course.category}</p>
                <h2 className="mt-1 font-rubik text-lg font-bold text-neutral-900 group-hover:text-greenx">{course.title}</h2>
                <p className="mb-4 text-sm text-muted-foreground">
                  {findById(data.instructors, course.instructorId)?.fullName} · {course.schedule}
                </p>
                <ProgressBar value={getCourseProgress(data, course.id)} label="Progress" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
