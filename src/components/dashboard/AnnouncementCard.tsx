import type { ReactNode } from "react";
import { Megaphone } from "lucide-react";
import type { Announcement } from "@/data/types";
import { formatDate } from "@/lib/format";

export default function AnnouncementCard({
  announcement,
  audienceLabel,
  authorName,
  actions,
}: {
  announcement: Announcement;
  audienceLabel: string;
  authorName?: string;
  actions?: ReactNode;
}) {
  return (
    <article className="flex gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-greenx/10 text-greenx">
        <Megaphone className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="font-rubik font-bold text-neutral-900">{announcement.title}</h3>
          {actions}
        </div>
        <p className="mt-1 whitespace-pre-line text-sm leading-6 text-neutral-700">{announcement.message}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          <span className="font-semibold text-greenx">{audienceLabel}</span>
          {authorName ? ` · ${authorName}` : ""} · {formatDate(announcement.createdAt)}
        </p>
      </div>
    </article>
  );
}
