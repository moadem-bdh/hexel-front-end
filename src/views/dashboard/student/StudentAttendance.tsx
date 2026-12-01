"use client";

import { CheckCircle2, ClipboardCheck, Clock, XCircle } from "lucide-react";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { findById, getAttendanceStats } from "@/data/selectors";
import { formatDate } from "@/lib/format";
import PageHeader from "@/components/ui/PageHeader";
import StatCard from "@/components/ui/StatCard";
import Card, { CardHeader } from "@/components/ui/Card";
import ProgressBar from "@/components/ui/ProgressBar";
import DataTable from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";

export default function StudentAttendance() {
  const { data } = usePlatform();
  const { user } = useAuth();
  if (!user) return null;

  const records = data.attendance
    .filter((a) => a.studentId === user.id)
    .map((record) => ({ record, session: findById(data.sessions, record.sessionId) }))
    .filter((row) => row.session)
    .sort((a, b) => b.session!.date.localeCompare(a.session!.date));
  const stats = getAttendanceStats(records.map((r) => r.record));
  const courseIds = [...new Set(records.map((r) => r.session!.courseId))];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Attendance" description="Your attendance history for live sessions." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Attendance rate" value={`${stats.rate}%`} icon={<ClipboardCheck className="size-5" />} hint="Present + late" />
        <StatCard label="Present" value={stats.present} icon={<CheckCircle2 className="size-5" />} />
        <StatCard label="Late" value={stats.late} icon={<Clock className="size-5" />} />
        <StatCard label="Absent / excused" value={`${stats.absent} / ${stats.excused}`} icon={<XCircle className="size-5" />} />
      </div>

      {courseIds.length > 0 && (
        <Card>
          <CardHeader title="By course" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {courseIds.map((courseId) => (
              <ProgressBar
                key={courseId}
                label={findById(data.courses, courseId)?.title}
                value={getAttendanceStats(records.filter((r) => r.session!.courseId === courseId).map((r) => r.record)).rate}
              />
            ))}
          </div>
        </Card>
      )}

      <DataTable
        rows={records}
        rowKey={(row) => row.record.id}
        emptyTitle="No attendance recorded yet"
        columns={[
          { header: "Session", cell: (row) => <span className="font-medium text-neutral-900">{row.session!.title}</span> },
          { header: "Course", cell: (row) => findById(data.courses, row.session!.courseId)?.title },
          { header: "Date", cell: (row) => formatDate(row.session!.date) },
          { header: "Status", cell: (row) => <StatusBadge status={row.record.status} /> },
        ]}
      />
    </div>
  );
}
