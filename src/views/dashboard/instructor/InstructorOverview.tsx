"use client";

import Link from "next/link";
import { BookOpen, CalendarDays, FileCheck, Users } from "lucide-react";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { findById, getCourseStudents, getInstructorAnnouncements, getInstructorCourses, isUpcoming, sortByDate } from "@/data/selectors";
import { formatDate } from "@/lib/format";
import Card, { CardHeader } from "@/components/ui/Card";
import StatCard from "@/components/ui/StatCard";
import StatusBadge from "@/components/ui/StatusBadge";
import SessionCard from "@/components/dashboard/SessionCard";

export default function InstructorOverview() {
  const { data } = usePlatform();
  const { user } = useAuth();
  if (!user) return null;

  const courses = getInstructorCourses(data, user.id);
  const courseIds = courses.map((c) => c.id);
  const studentIds = new Set(courses.flatMap((c) => getCourseStudents(data, c.id).map((s) => s.id)));
  const upcoming = sortByDate(data.sessions.filter((s) => courseIds.includes(s.courseId) && isUpcoming(s) && s.status === "scheduled"));
  const toReview = data.submissions.filter((s) => {
    const assignment = findById(data.assignments, s.assignmentId);
    return assignment && courseIds.includes(assignment.courseId) && s.status !== "graded";
  });
  const announcements = getInstructorAnnouncements(data, user.id).slice(0, 3);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-rubik text-2xl font-extrabold md:text-3xl">Hello, {user.fullName.split(" ")[0]}</h1>
        <p className="mt-1 text-muted-foreground">An overview of your courses and what needs your attention.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Assigned courses" value={courses.length} icon={<BookOpen className="size-5" />} />
        <StatCard label="Active students" value={studentIds.size} icon={<Users className="size-5" />} />
        <StatCard label="Upcoming sessions" value={upcoming.length} icon={<CalendarDays className="size-5" />} hint={upcoming[0] ? `Next: ${formatDate(upcoming[0].date)}` : undefined} />
        <StatCard label="Submissions to review" value={toReview.length} icon={<FileCheck className="size-5" />} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Next sessions" action={<Link href="/dashboard/instructor/sessions" className="text-sm font-medium text-greenx">Manage sessions</Link>} />
          <div className="flex flex-col gap-3">
            {upcoming.length === 0 && <p className="text-sm text-muted-foreground">No upcoming sessions.</p>}
            {upcoming.slice(0, 3).map((session) => (
              <SessionCard key={session.id} session={session} courseTitle={findById(data.courses, session.courseId)?.title} />
            ))}
          </div>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader title="To review" action={<Link href="/dashboard/instructor/submissions" className="text-sm font-medium text-greenx">All</Link>} />
            <ul className="flex flex-col divide-y divide-neutral-100">
              {toReview.length === 0 && <li className="text-sm text-muted-foreground">All submissions are graded.</li>}
              {toReview.slice(0, 5).map((submission) => (
                <li key={submission.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{findById(data.students, submission.studentId)?.fullName}</p>
                    <p className="truncate text-xs text-muted-foreground">{findById(data.assignments, submission.assignmentId)?.title}</p>
                  </div>
                  <StatusBadge status={submission.status} />
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Announcements" />
            <ul className="flex flex-col gap-3">
              {announcements.map((announcement) => (
                <li key={announcement.id} className="rounded-xl bg-neutral-50 p-3">
                  <p className="text-sm font-semibold">{announcement.title}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(announcement.createdAt)}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
