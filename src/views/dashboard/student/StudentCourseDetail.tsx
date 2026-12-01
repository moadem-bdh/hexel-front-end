"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { findById, getCourseProgress, getEnrollment, hasCourseAccess, sortByDate } from "@/data/selectors";
import { formatDate } from "@/lib/format";
import Card, { CardHeader } from "@/components/ui/Card";
import Tabs from "@/components/ui/Tabs";
import ProgressBar from "@/components/ui/ProgressBar";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import StatusBadge from "@/components/ui/StatusBadge";
import Avatar from "@/components/ui/Avatar";
import SessionCard from "@/components/dashboard/SessionCard";
import ResourceItem from "@/components/dashboard/ResourceItem";
import AssignmentCard from "./AssignmentCard";

export default function StudentCourseDetail({ courseId }: { courseId: string }) {
  const { data } = usePlatform();
  const { user } = useAuth();
  const [tab, setTab] = useState("overview");
  if (!user) return null;

  const course = findById(data.courses, courseId);

  // Access check: pending / rejected / cancelled enrollments never grant access
  if (!course || !hasCourseAccess(data, user.id, courseId)) {
    const enrollment = getEnrollment(data, user.id, courseId);
    return (
      <EmptyState
        icon={<Lock className="size-6" />}
        title="You don't have access to this course"
        message={
          enrollment
            ? `Your enrollment status is "${enrollment.status}". Only approved enrollments give access to sessions and resources.`
            : "You need an approved enrollment to access this course."
        }
        action={<Button href="/dashboard/student/enrollments">My enrollments</Button>}
      />
    );
  }

  const instructor = findById(data.instructors, course.instructorId);
  const sessions = sortByDate(data.sessions.filter((s) => s.courseId === course.id));
  const resources = data.resources.filter((r) => r.courseId === course.id && r.status === "published");
  const assignments = data.assignments.filter((a) => a.courseId === course.id).sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  return (
    <div>
      <Link href="/dashboard/student/courses" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-greenx no-underline">
        <ArrowLeft className="size-4" />
        My courses
      </Link>

      <Card className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-greenx">{course.category}</p>
          <h1 className="font-rubik text-2xl font-extrabold md:text-3xl">{course.title}</h1>
          <p className="text-sm text-muted-foreground">
            {course.schedule} · {course.format} · {course.duration}
          </p>
        </div>
        <div className="w-full md:w-64">
          <ProgressBar value={getCourseProgress(data, course.id)} label="Course progress" />
        </div>
      </Card>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "overview", label: "Overview" },
          { value: "sessions", label: "Sessions", count: sessions.length },
          { value: "resources", label: "Resources", count: resources.length },
          { value: "assignments", label: "Assignments", count: assignments.length },
        ]}
      />

      {tab === "overview" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-2">
            <Card>
              <CardHeader title="About this course" />
              <p className="text-sm leading-6 text-neutral-700">{course.description}</p>
            </Card>
            <Card>
              <CardHeader title="Modules" />
              <ol className="flex flex-col gap-3">
                {course.modules.map((module, index) => (
                  <li key={module.id} className="flex gap-3 rounded-xl bg-neutral-50 p-3">
                    <span className="font-gilroy text-xl font-extrabold text-greenx">{index + 1}</span>
                    <div>
                      <p className="font-semibold">{module.title}</p>
                      <p className="text-sm text-muted-foreground">{module.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
          <div className="flex flex-col gap-6">
            {instructor && (
              <Card>
                <CardHeader title="Instructor" />
                <div className="flex items-center gap-3">
                  <Avatar name={instructor.fullName} className="size-12" />
                  <div>
                    <p className="font-semibold">{instructor.fullName}</p>
                    <p className="text-sm text-muted-foreground">{instructor.specialty}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-neutral-600">{instructor.email}</p>
              </Card>
            )}
            <Card>
              <CardHeader title="Schedule" />
              <dl className="flex flex-col gap-2 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Start date</dt><dd>{formatDate(course.startDate)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Sessions</dt><dd>{course.schedule}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Format</dt><dd>{course.format}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Status</dt><dd><StatusBadge status="approved" label="Enrolled" /></dd></div>
              </dl>
            </Card>
          </div>
        </div>
      )}

      {tab === "sessions" && (
        <div className="flex flex-col gap-3">
          {sessions.length === 0 && <EmptyState title="No sessions scheduled yet" />}
          {sessions.map((session) => (
            <SessionCard key={session.id} session={session} instructorName={instructor?.fullName} />
          ))}
        </div>
      )}

      {tab === "resources" && (
        <div className="flex flex-col gap-6">
          {resources.length === 0 && <EmptyState title="No resources yet" />}
          {course.modules.map((module) => {
            const moduleResources = resources.filter((r) => r.moduleId === module.id);
            if (moduleResources.length === 0) return null;
            return (
              <div key={module.id}>
                <h3 className="mb-2 font-rubik font-bold">{module.title}</h3>
                <div className="flex flex-col gap-2">
                  {moduleResources.map((resource) => (
                    <ResourceItem key={resource.id} resource={resource} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "assignments" && (
        <div className="flex flex-col gap-3">
          {assignments.length === 0 && <EmptyState title="No assignments yet" />}
          {assignments.map((assignment) => (
            <AssignmentCard key={assignment.id} assignment={assignment} />
          ))}
        </div>
      )}
    </div>
  );
}
