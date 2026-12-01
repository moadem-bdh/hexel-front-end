"use client";

import { useState } from "react";
import Link from "next/link";
import { Ban, ClipboardCheck, Pencil, Plus } from "lucide-react";
import type { Session } from "@/data/types";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth, dashboardHome } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import useStaffCourses from "@/hooks/useStaffCourses";
import { findById, isUpcoming, sortByDate } from "@/data/selectors";
import { isManagement } from "@/data/permissions";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Tabs from "@/components/ui/Tabs";
import IconButton from "@/components/ui/IconButton";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Toolbar, { FilterSelect, SearchInput } from "@/components/ui/Toolbar";
import SessionCard from "@/components/dashboard/SessionCard";
import SessionForm from "@/components/forms/SessionForm";

// Sessions page for instructors (own courses) and admins (all courses)
export default function SessionsManager() {
  const { data, saveSession } = usePlatform();
  const { role } = useAuth();
  const showToast = useToast();
  const courses = useStaffCourses();
  const [tab, setTab] = useState("upcoming");
  const [courseId, setCourseId] = useState("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Session | "new" | null>(null);
  const [toCancel, setToCancel] = useState<Session | null>(null);

  const courseIds = courses.map((c) => c.id);
  const sessions = data.sessions.filter(
    (s) =>
      courseIds.includes(s.courseId) &&
      (courseId === "all" || s.courseId === courseId) &&
      s.title.toLowerCase().includes(search.toLowerCase()),
  );
  const groups = {
    upcoming: sortByDate(sessions.filter((s) => isUpcoming(s) && s.status !== "cancelled")),
    past: sortByDate(sessions.filter((s) => !isUpcoming(s) && s.status !== "cancelled"), "desc"),
    cancelled: sortByDate(sessions.filter((s) => s.status === "cancelled"), "desc"),
  };
  const list = groups[tab as keyof typeof groups];

  async function cancelSession(session: Session) {
    const { id, ...input } = session;
    await saveSession({ ...input, status: "cancelled" }, id);
    showToast("Session cancelled. Students have been notified.");
  }

  return (
    <div>
      <PageHeader
        title="Sessions"
        description="Schedule live sessions and share their Google Meet links with approved students."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setEditing("new")} disabled={courses.length === 0}>
            New session
          </Button>
        }
      />

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "upcoming", label: "Upcoming", count: groups.upcoming.length },
          { value: "past", label: "Previous", count: groups.past.length },
          { value: "cancelled", label: "Cancelled", count: groups.cancelled.length },
        ]}
      />
      <Toolbar>
        <SearchInput value={search} onChange={setSearch} placeholder="Search sessions" />
        <FilterSelect label="Course" value={courseId} onChange={setCourseId} options={[{ value: "all", label: "All courses" }, ...courses.map((c) => ({ value: c.id, label: c.title }))]} />
      </Toolbar>

      {list.length === 0 ? (
        <EmptyState title="No sessions" message="Create a session to see it here and in the students' schedule." />
      ) : (
        <div className="flex flex-col gap-3">
          {list.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              courseTitle={findById(data.courses, session.courseId)?.title}
              instructorName={isManagement(role) ? findById(data.instructors, session.instructorId)?.fullName : undefined}
              actions={
                <>
                  <Link
                    href={`${dashboardHome[role!]}/attendance?session=${session.id}`}
                    title="Attendance"
                    aria-label="Attendance"
                    className="inline-flex size-8 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-greenx"
                  >
                    <ClipboardCheck className="size-4" />
                  </Link>
                  <IconButton label="Edit or reschedule" onClick={() => setEditing(session)}>
                    <Pencil className="size-4" />
                  </IconButton>
                  {session.status === "scheduled" && (
                    <IconButton label="Cancel session" danger onClick={() => setToCancel(session)}>
                      <Ban className="size-4" />
                    </IconButton>
                  )}
                </>
              }
            />
          ))}
        </div>
      )}

      {editing && <SessionForm key={editing === "new" ? "new" : editing.id} courses={courses} session={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}

      <ConfirmDialog
        open={!!toCancel}
        onClose={() => setToCancel(null)}
        title="Cancel this session?"
        message="Students will see the session as cancelled. You can reschedule it later by editing it."
        confirmLabel="Cancel session"
        onConfirm={() => cancelSession(toCancel!)}
      />
    </div>
  );
}
