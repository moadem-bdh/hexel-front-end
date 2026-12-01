"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import type { AttendanceStatus } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useToast } from "@/contexts/ToastContext";
import useStaffCourses from "@/hooks/useStaffCourses";
import { findById, getAttendanceStats, getCourseStudents, sortByDate } from "@/data/selectors";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/ui/PageHeader";
import Card, { CardHeader } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Avatar from "@/components/ui/Avatar";
import EmptyState from "@/components/ui/EmptyState";
import DataTable from "@/components/ui/DataTable";
import ProgressBar from "@/components/ui/ProgressBar";
import Toolbar, { FilterSelect } from "@/components/ui/Toolbar";

const statuses: { value: AttendanceStatus; label: string; active: string }[] = [
  { value: "present", label: "Present", active: "bg-emerald-600 text-white border-emerald-600" },
  { value: "late", label: "Late", active: "bg-amber-500 text-white border-amber-500" },
  { value: "absent", label: "Absent", active: "bg-red-600 text-white border-red-600" },
  { value: "excused", label: "Excused", active: "bg-violet-600 text-white border-violet-600" },
];

// Roster of one session: one status per approved student
function AttendanceRoster({ sessionId }: { sessionId: string }) {
  const { data, saveAttendance } = usePlatform();
  const showToast = useToast();
  const session = findById(data.sessions, sessionId)!;
  const students = getCourseStudents(data, session.courseId, ["approved", "completed"]);

  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>(() =>
    Object.fromEntries(
      students.map((student) => [
        student.id,
        data.attendance.find((a) => a.sessionId === sessionId && a.studentId === student.id)?.status ?? "present",
      ]),
    ),
  );
  const [loading, setLoading] = useState(false);
  const alreadyRecorded = data.attendance.some((a) => a.sessionId === sessionId);

  async function handleSave() {
    setLoading(true);
    await saveAttendance(sessionId, marks);
    setLoading(false);
    showToast("Attendance saved");
  }

  if (students.length === 0) return <EmptyState title="No approved students in this course" />;

  return (
    <Card>
      <CardHeader
        title={session.title}
        description={`${findById(data.courses, session.courseId)?.title} · ${formatDate(session.date)} · ${session.startTime}–${session.endTime}`}
        action={
          <Button size="sm" variant="secondary" onClick={() => setMarks(Object.fromEntries(students.map((s) => [s.id, "present"])))}>
            Mark all present
          </Button>
        }
      />
      {!alreadyRecorded && <p className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Attendance has not been recorded for this session yet.</p>}
      <ul className="divide-y divide-neutral-100">
        {students.map((student) => (
          <li key={student.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Avatar name={student.fullName} className="size-8" />
              <span className="font-medium">{student.fullName}</span>
            </div>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={`Attendance of ${student.fullName}`}>
              {statuses.map((status) => (
                <button
                  key={status.value}
                  type="button"
                  role="radio"
                  aria-checked={marks[student.id] === status.value}
                  onClick={() => setMarks((prev) => ({ ...prev, [student.id]: status.value }))}
                  className={cn(
                    "cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                    marks[student.id] === status.value ? status.active : "border-neutral-200 text-neutral-600 hover:border-neutral-400",
                  )}
                >
                  {status.label}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-end">
        <Button loading={loading} onClick={handleSave}>
          Save attendance
        </Button>
      </div>
    </Card>
  );
}

export default function AttendanceManager() {
  const { data } = usePlatform();
  const courses = useStaffCourses();
  const searchParams = useSearchParams();

  const sessions = sortByDate(
    data.sessions.filter((s) => courses.some((c) => c.id === s.courseId) && s.status !== "cancelled"),
    "desc",
  );
  const initialSession = findById(sessions, searchParams.get("session") ?? "") ?? sessions.find((s) => s.status === "completed") ?? sessions[0];
  const [courseId, setCourseId] = useState(initialSession?.courseId ?? "all");
  const [sessionId, setSessionId] = useState(initialSession?.id ?? "");

  const courseSessions = sessions.filter((s) => courseId === "all" || s.courseId === courseId);
  const courseStudents = courseId === "all" ? [] : getCourseStudents(data, courseId, ["approved", "completed"]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Attendance" description="Record and review attendance for each live session." />

      <Toolbar>
        <FilterSelect
          label="Course"
          value={courseId}
          onChange={(value) => {
            setCourseId(value);
            setSessionId(sessions.find((s) => value === "all" || s.courseId === value)?.id ?? "");
          }}
          options={[{ value: "all", label: "All courses" }, ...courses.map((c) => ({ value: c.id, label: c.title }))]}
        />
        <FilterSelect
          label="Session"
          value={sessionId}
          onChange={setSessionId}
          options={courseSessions.map((s) => ({ value: s.id, label: `${formatDate(s.date)} · ${s.title}` }))}
        />
      </Toolbar>

      {sessionId ? <AttendanceRoster key={sessionId} sessionId={sessionId} /> : <EmptyState title="No sessions to record" />}

      {courseStudents.length > 0 && (
        <div>
          <h2 className="mb-3 font-rubik text-lg font-bold">Course attendance overview</h2>
          <DataTable
            rows={courseStudents}
            rowKey={(row) => row.id}
            columns={[
              { header: "Student", cell: (row) => <span className="font-medium text-neutral-900">{row.fullName}</span> },
              {
                header: "Attendance rate",
                className: "w-1/2",
                cell: (row) => {
                  const sessionIds = data.sessions.filter((s) => s.courseId === courseId).map((s) => s.id);
                  const stats = getAttendanceStats(data.attendance.filter((a) => a.studentId === row.id && sessionIds.includes(a.sessionId)));
                  return (
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <ProgressBar value={stats.rate} />
                      </div>
                      <span className="w-28 text-xs text-muted-foreground">
                        {stats.rate}% · {stats.absent} absent
                      </span>
                    </div>
                  );
                },
              },
            ]}
          />
        </div>
      )}
    </div>
  );
}
