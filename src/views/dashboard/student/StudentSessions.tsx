"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { findById, getApprovedCourseIds, getStudentSessions, isUpcoming, sortByDate } from "@/data/selectors";
import { formatDate } from "@/lib/format";
import PageHeader from "@/components/ui/PageHeader";
import Tabs from "@/components/ui/Tabs";
import EmptyState from "@/components/ui/EmptyState";
import Toolbar, { FilterSelect } from "@/components/ui/Toolbar";
import SessionCard from "@/components/dashboard/SessionCard";

export default function StudentSessions() {
  const { data } = usePlatform();
  const { user } = useAuth();
  const [tab, setTab] = useState("upcoming");
  const [courseId, setCourseId] = useState("all");
  if (!user) return null;

  // Only sessions of approved courses: meeting links stay private
  const all = getStudentSessions(data, user.id).filter((s) => courseId === "all" || s.courseId === courseId);
  const upcoming = sortByDate(all.filter(isUpcoming));
  const past = sortByDate(all.filter((s) => !isUpcoming(s)), "desc");
  const list = tab === "upcoming" ? upcoming : past;

  // Group sessions by date for a simple agenda view
  const days = [...new Set(list.map((s) => s.date))];
  const courseOptions = getApprovedCourseIds(data, user.id).map((id) => ({ value: id, label: findById(data.courses, id)?.title ?? id }));

  return (
    <div>
      <PageHeader title="Sessions & Schedule" description="Live sessions of your approved courses. Sessions are not recorded, so join on time." />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "upcoming", label: "Upcoming", count: upcoming.length },
            { value: "past", label: "Previous", count: past.length },
          ]}
        />
        <Toolbar>
          <FilterSelect label="Filter by course" value={courseId} onChange={setCourseId} options={[{ value: "all", label: "All courses" }, ...courseOptions]} />
        </Toolbar>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={<CalendarDays className="size-6" />} title={tab === "upcoming" ? "No upcoming sessions" : "No previous sessions"} />
      ) : (
        <div className="flex flex-col gap-6">
          {days.map((date) => (
            <div key={date}>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { weekday: "long" })} · {formatDate(date)}
              </h2>
              <div className="flex flex-col gap-3">
                {list
                  .filter((s) => s.date === date)
                  .map((session) => (
                    <SessionCard
                      key={session.id}
                      session={session}
                      courseTitle={findById(data.courses, session.courseId)?.title}
                      instructorName={findById(data.instructors, session.instructorId)?.fullName}
                    />
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
