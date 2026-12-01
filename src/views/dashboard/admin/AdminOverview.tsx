"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Award, BookOpen, CalendarDays, Clock, CreditCard, FileCheck, GraduationCap, UserCheck, Users, Wallet } from "lucide-react";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { can } from "@/data/permissions";
import { findById, isUpcoming, outstandingOf } from "@/data/selectors";
import { formatCurrency, formatDate } from "@/lib/format";
import Card, { CardHeader } from "@/components/ui/Card";
import StatCard from "@/components/ui/StatCard";
import Button from "@/components/ui/Button";

type Activity = { id: string; date: string; icon: ReactNode; text: string };

export default function AdminOverview() {
  const { data } = usePlatform();
  const { role } = useAuth();
  const showMoney = can(role, "overview.revenue");

  const pending = data.enrollments.filter((e) => e.status === "pending").sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));
  const activeStudents = new Set(data.enrollments.filter((e) => e.status === "approved").map((e) => e.studentId));
  const upcomingSessions = data.sessions.filter((s) => isUpcoming(s) && s.status === "scheduled");
  const completed = data.enrollments.filter((e) => e.status === "completed").length;
  const revenue = data.payments.filter((p) => p.status !== "refunded").reduce((sum, p) => sum + p.amountPaid, 0);
  const outstanding = data.payments.reduce((sum, p) => sum + outstandingOf(p), 0);
  const toReview = data.submissions.filter((s) => s.status !== "graded").length;
  const unpaid = data.payments.filter((p) => p.status === "pending" || p.status === "partial").length;

  // Recent activity built from the latest records of several entities
  const activities: Activity[] = [
    ...data.enrollments.map((e) => ({
      id: e.id,
      date: e.decidedAt ?? e.requestedAt,
      icon: <GraduationCap className="size-4" />,
      text: `${findById(data.students, e.studentId)?.fullName} · ${findById(data.courses, e.courseId)?.title} (${e.status})`,
    })),
    ...data.submissions.map((s) => ({
      id: s.id,
      date: s.submittedAt,
      icon: <FileCheck className="size-4" />,
      text: `${findById(data.students, s.studentId)?.fullName} submitted ${findById(data.assignments, s.assignmentId)?.title}`,
    })),
    ...(showMoney ? data.payments : []).map((p) => ({
      id: p.id,
      date: p.date,
      icon: <CreditCard className="size-4" />,
      text: `${formatCurrency(p.amountPaid)} from ${findById(data.students, p.studentId)?.fullName} (${p.status})`,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-rubik text-2xl font-extrabold md:text-3xl">{role === "manager" ? "Manager" : "Admin"} overview</h1>
        <p className="mt-1 text-muted-foreground">The state of the training platform at a glance.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total students" value={data.students.length} icon={<Users className="size-5" />} />
        <StatCard label="Active students" value={activeStudents.size} hint="With an approved enrollment" icon={<UserCheck className="size-5" />} />
        <StatCard label="Instructors" value={data.instructors.length} hint={`${data.instructors.filter((i) => i.status === "active").length} active`} icon={<GraduationCap className="size-5" />} />
        <StatCard label="Courses" value={data.courses.length} hint={`${data.courses.filter((c) => c.status === "published").length} published`} icon={<BookOpen className="size-5" />} />
        <StatCard label="Pending enrollments" value={pending.length} icon={<Clock className="size-5" />} />
        <StatCard label="Upcoming sessions" value={upcomingSessions.length} icon={<CalendarDays className="size-5" />} />
        <StatCard label="Completed enrollments" value={completed} icon={<Award className="size-5" />} />
        {showMoney && (
          <StatCard label="Revenue collected" value={formatCurrency(revenue)} hint={`${formatCurrency(outstanding)} outstanding`} icon={<Wallet className="size-5" />} />
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Pending enrollment requests" action={<Button size="sm" variant="secondary" href="/dashboard/management/enrollments">Review all</Button>} />
          {pending.length === 0 ? (
            <p className="text-sm text-muted-foreground">No pending requests.</p>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {pending.slice(0, 6).map((enrollment) => (
                <li key={enrollment.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">{findById(data.students, enrollment.studentId)?.fullName}</p>
                    <p className="text-sm text-muted-foreground">{findById(data.courses, enrollment.courseId)?.title}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">Requested {formatDate(enrollment.requestedAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader title="Pending actions" />
            <ul className="flex flex-col gap-2 text-sm">
              {[
                { label: "Enrollment requests", value: pending.length, href: "/dashboard/management/enrollments" },
                { label: "Submissions to grade", value: toReview, href: "/dashboard/management/submissions" },
                ...(showMoney ? [{ label: "Unpaid or partial payments", value: unpaid, href: "/dashboard/management/payments" }] : []),
              ].map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="flex items-center justify-between rounded-xl bg-neutral-50 px-3 py-2.5 text-neutral-800 no-underline hover:bg-greenx/5">
                    {item.label}
                    <span className="rounded-full bg-greenx px-2 py-0.5 text-xs font-bold text-white">{item.value}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Recent activity" />
            <ul className="flex flex-col gap-3">
              {activities.map((activity) => (
                <li key={activity.id} className="flex gap-3 text-sm">
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-greenx/10 text-greenx">{activity.icon}</span>
                  <div className="min-w-0">
                    <p className="text-neutral-800">{activity.text}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(activity.date)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
