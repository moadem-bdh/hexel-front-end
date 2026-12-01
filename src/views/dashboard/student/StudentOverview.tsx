"use client";

import Link from "next/link";
import { BookOpen, CalendarDays, ClipboardCheck, Clock } from "lucide-react";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import {
  findById,
  getApprovedCourseIds,
  getAssignmentState,
  getAttendanceStats,
  getAudienceLabel,
  getNextSession,
  getStudentAnnouncements,
  getStudentAssignments,
  getStudentEnrollments,
  getStudentResources,
  getStudentSessions,
  getSubmission,
} from "@/data/selectors";
import { formatDate, todayString } from "@/lib/format";
import Card, { CardHeader } from "@/components/ui/Card";
import StatCard from "@/components/ui/StatCard";
import StatusBadge from "@/components/ui/StatusBadge";
import Button from "@/components/ui/Button";
import SessionCard from "@/components/dashboard/SessionCard";
import ResourceItem from "@/components/dashboard/ResourceItem";

export default function StudentOverview() {
  const { data } = usePlatform();
  const { user } = useAuth();
  if (!user) return null;

  const activeCourses = getApprovedCourseIds(data, user.id);
  const pending = getStudentEnrollments(data, user.id).filter((e) => e.status === "pending");
  const nextSession = getNextSession(getStudentSessions(data, user.id));
  const attendance = getAttendanceStats(data.attendance.filter((a) => a.studentId === user.id));
  const announcements = getStudentAnnouncements(data, user.id).slice(0, 3);
  const resources = [...getStudentResources(data, user.id)].sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)).slice(0, 3);
  const upcomingAssignments = getStudentAssignments(data, user.id)
    .filter((a) => a.dueDate >= todayString() && getAssignmentState(a, getSubmission(data, a.id, user.id)) === "not-submitted")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 4);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-rubik text-2xl font-extrabold md:text-3xl">Welcome back, {user.fullName.split(" ")[0]}</h1>
        <p className="mt-1 text-muted-foreground">Here is what is happening with your training.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active courses" value={activeCourses.length} icon={<BookOpen className="size-5" />} />
        <StatCard label="Pending requests" value={pending.length} icon={<Clock className="size-5" />} />
        <StatCard
          label="Next session"
          value={nextSession ? formatDate(nextSession.date) : "—"}
          hint={nextSession ? `${nextSession.startTime} · ${findById(data.courses, nextSession.courseId)?.title}` : "Nothing scheduled"}
          icon={<CalendarDays className="size-5" />}
        />
        <StatCard label="Attendance rate" value={`${attendance.rate}%`} hint={`${attendance.total} sessions recorded`} icon={<ClipboardCheck className="size-5" />} />
      </div>

      {activeCourses.length === 0 && (
        <Card className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-rubik font-bold">You don&apos;t have access to any course yet</p>
            <p className="text-sm text-muted-foreground">
              Browse the catalog and send an enrollment request. Access is granted once an administrator approves it.
            </p>
          </div>
          <Button href="/courses">Browse courses</Button>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          <Card>
            <CardHeader title="Next session" action={<Link href="/dashboard/student/sessions" className="text-sm font-medium text-greenx">View schedule</Link>} />
            {nextSession ? (
              <SessionCard
                session={nextSession}
                courseTitle={findById(data.courses, nextSession.courseId)?.title}
                instructorName={findById(data.instructors, nextSession.instructorId)?.fullName}
              />
            ) : (
              <p className="text-sm text-muted-foreground">No upcoming sessions.</p>
            )}
          </Card>

          <Card>
            <CardHeader title="Recently added resources" action={<Link href="/dashboard/student/resources" className="text-sm font-medium text-greenx">All resources</Link>} />
            <div className="flex flex-col gap-3">
              {resources.length === 0 && <p className="text-sm text-muted-foreground">No resources yet.</p>}
              {resources.map((resource) => (
                <ResourceItem key={resource.id} resource={resource} />
              ))}
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader title="Upcoming assignments" />
            <ul className="flex flex-col divide-y divide-neutral-100">
              {upcomingAssignments.length === 0 && <li className="text-sm text-muted-foreground">You are all caught up.</li>}
              {upcomingAssignments.map((assignment) => (
                <li key={assignment.id} className="py-3 first:pt-0">
                  <Link href="/dashboard/student/assignments" className="font-medium text-neutral-900 no-underline hover:text-greenx">
                    {assignment.title}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {findById(data.courses, assignment.courseId)?.title} · due {formatDate(assignment.dueDate)}
                  </p>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Attendance" />
            <div className="grid grid-cols-2 gap-3 text-sm">
              {(["present", "late", "absent", "excused"] as const).map((status) => (
                <div key={status} className="flex items-center justify-between rounded-xl bg-neutral-50 px-3 py-2">
                  <StatusBadge status={status} />
                  <span className="font-bold">{attendance[status]}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Recent announcements" action={<Link href="/dashboard/student/announcements" className="text-sm font-medium text-greenx">See all</Link>} />
            <ul className="flex flex-col gap-3">
              {announcements.map((announcement) => (
                <li key={announcement.id} className="rounded-xl bg-neutral-50 p-3">
                  <p className="text-sm font-semibold">{announcement.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {getAudienceLabel(data, announcement.audience, announcement.courseId, announcement.groupId)} · {formatDate(announcement.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
