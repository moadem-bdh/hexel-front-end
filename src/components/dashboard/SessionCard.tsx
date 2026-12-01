import type { ReactNode } from "react";
import { CalendarDays, Clock, UserRound, Video } from "lucide-react";
import type { Session } from "@/data/types";
import { formatDate } from "@/lib/format";
import StatusBadge from "@/components/ui/StatusBadge";

type Props = {
  session: Session;
  courseTitle?: string;
  instructorName?: string;
  // Only authorized viewers get the Google Meet link
  showMeetLink?: boolean;
  actions?: ReactNode;
};

export default function SessionCard({ session, courseTitle, instructorName, showMeetLink = true, actions }: Props) {
  const date = new Date(`${session.date}T00:00:00`);
  const canJoin = showMeetLink && session.status === "scheduled";

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
      {/* Date block */}
      <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-xl bg-greenx/10 text-greenx">
        <span className="text-xs font-semibold uppercase">{date.toLocaleDateString("en-GB", { month: "short" })}</span>
        <span className="font-rubik text-2xl font-extrabold leading-none">{date.getDate()}</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-rubik font-bold text-neutral-900">{session.title}</p>
          <StatusBadge status={session.status} />
        </div>
        {courseTitle && <p className="text-sm font-medium text-greenx">{courseTitle}</p>}
        <p className="mt-1 line-clamp-2 text-sm text-neutral-600">{session.description}</p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500">
          <span className="flex items-center gap-1">
            <CalendarDays className="size-3.5" />
            {formatDate(session.date)}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" />
            {session.startTime} – {session.endTime}
          </span>
          {instructorName && (
            <span className="flex items-center gap-1">
              <UserRound className="size-3.5" />
              {instructorName}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {canJoin && (
          <a
            href={session.meetLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-greenx px-4 font-rubik text-xs font-semibold text-white no-underline hover:bg-black"
          >
            <Video className="size-4" />
            Join Google Meet
          </a>
        )}
        {actions}
      </div>
    </div>
  );
}
