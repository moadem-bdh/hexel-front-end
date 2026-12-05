"use client";

import type { ReactNode } from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { AlertTriangle, Award, CheckCircle2, Clock, Info, MinusCircle, XCircle, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { capitalize } from "@/lib/format";

// One tone per status: pill colors, icon and a tooltip in the same color family
type Tone = { pill: string; icon: LucideIcon; iconColor: string; tip: string; tipTitle: string; tipText: string; arrow: string };

const tones = {
  green: { pill: "border-green-500/30 bg-green-500/10 text-green-700 hover:bg-green-500/20", icon: CheckCircle2, iconColor: "text-green-600", tip: "bg-green-100", tipTitle: "text-green-900", tipText: "text-green-800/80", arrow: "fill-green-100" },
  amber: { pill: "border-yellow-500/30 bg-yellow-500/10 text-yellow-700 hover:bg-yellow-500/20", icon: Clock, iconColor: "text-yellow-600", tip: "bg-yellow-100", tipTitle: "text-yellow-900", tipText: "text-yellow-800/80", arrow: "fill-yellow-100" },
  warn: { pill: "border-yellow-500/30 bg-yellow-500/10 text-yellow-700 hover:bg-yellow-500/20", icon: AlertTriangle, iconColor: "text-yellow-600", tip: "bg-yellow-100", tipTitle: "text-yellow-900", tipText: "text-yellow-800/80", arrow: "fill-yellow-100" },
  blue: { pill: "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 hover:bg-cyan-500/20", icon: Info, iconColor: "text-cyan-600", tip: "bg-cyan-100", tipTitle: "text-cyan-900", tipText: "text-cyan-800/80", arrow: "fill-cyan-100" },
  red: { pill: "border-rose-500/30 bg-rose-500/10 text-rose-700 hover:bg-rose-500/20", icon: XCircle, iconColor: "text-rose-600", tip: "bg-rose-100", tipTitle: "text-rose-900", tipText: "text-rose-800/80", arrow: "fill-rose-100" },
  grey: { pill: "border-neutral-400/30 bg-neutral-500/10 text-neutral-600 hover:bg-neutral-500/20", icon: MinusCircle, iconColor: "text-neutral-500", tip: "bg-neutral-100", tipTitle: "text-neutral-900", tipText: "text-neutral-600", arrow: "fill-neutral-100" },
  violet: { pill: "border-violet-500/30 bg-violet-500/10 text-violet-700 hover:bg-violet-500/20", icon: Info, iconColor: "text-violet-600", tip: "bg-violet-100", tipTitle: "text-violet-900", tipText: "text-violet-800/80", arrow: "fill-violet-100" },
  brand: { pill: "border-greenx/30 bg-greenx/10 text-greenx hover:bg-greenx/20", icon: Award, iconColor: "text-greenx", tip: "bg-emerald-50", tipTitle: "text-greenx", tipText: "text-greenx/80", arrow: "fill-emerald-50" },
} satisfies Record<string, Tone>;

// Used for enrollments, sessions, payments, accounts, submissions, attendance, etc.
const statuses: Record<string, { tone: keyof typeof tones; title: string; description: string }> = {
  approved: { tone: "green", title: "Approved", description: "The request was accepted and access is granted." },
  active: { tone: "green", title: "Active", description: "This account or item is active and in use." },
  published: { tone: "green", title: "Published", description: "Visible to students." },
  paid: { tone: "green", title: "Paid", description: "The full amount has been received." },
  present: { tone: "green", title: "Present", description: "Attended the session on time." },
  graded: { tone: "green", title: "Graded", description: "The submission has a grade and feedback." },
  open: { tone: "green", title: "Open", description: "Currently accepting enrollments." },
  pending: { tone: "amber", title: "Pending", description: "Waiting for a decision or an action." },
  partial: { tone: "warn", title: "Partially paid", description: "Part of the amount was paid, a balance is still due." },
  late: { tone: "warn", title: "Late", description: "Arrived or submitted after the deadline." },
  submitted: { tone: "blue", title: "Submitted", description: "Handed in on time, waiting to be graded." },
  scheduled: { tone: "blue", title: "Scheduled", description: "Planned for an upcoming date." },
  rejected: { tone: "red", title: "Rejected", description: "The request was declined." },
  absent: { tone: "red", title: "Absent", description: "Did not attend the session." },
  overdue: { tone: "red", title: "Overdue", description: "The deadline has passed without a submission." },
  suspended: { tone: "red", title: "Suspended", description: "This account is blocked from signing in." },
  completed: { tone: "brand", title: "Completed", description: "The course was finished successfully." },
  excused: { tone: "violet", title: "Excused", description: "Absent with a valid reason." },
  cancelled: { tone: "grey", title: "Cancelled", description: "This was cancelled and is no longer active." },
  draft: { tone: "grey", title: "Draft", description: "Not visible to students yet." },
  archived: { tone: "grey", title: "Archived", description: "Kept for records, no longer offered." },
  inactive: { tone: "grey", title: "Inactive", description: "Deactivated, cannot sign in or be used." },
  refunded: { tone: "grey", title: "Refunded", description: "The amount was returned to the student." },
  closed: { tone: "grey", title: "Closed", description: "No longer accepting enrollments." },
  "not-submitted": { tone: "grey", title: "Not submitted", description: "Nothing has been handed in yet." },
};

// Colors, icon and explanation for a status (unknown statuses fall back to grey)
export function statusStyle(status: string) {
  const info = statuses[status];
  return { info, tone: tones[info?.tone ?? "grey"] };
}

// Wraps a pill with the dark status tooltip (title + description)
export function StatusTooltip({ status, children }: { status: string; children: ReactNode }) {
  const { info, tone } = statusStyle(status);
  const Icon = tone.icon;
  if (!info) return <>{children}</>;
  return (
    <TooltipPrimitive.Provider delayDuration={150}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content side="top" sideOffset={6} className={cn("animate-in fade-in-0 z-[300] max-w-64 rounded-md p-3 shadow-md", tone.tip)}>
            <div className="flex items-start gap-2.5">
              <Icon className={cn("mt-0.5 size-4 shrink-0", tone.iconColor)} />
              <div className="flex flex-col gap-1">
                <p className={cn("text-xs leading-tight font-semibold", tone.tipTitle)}>{info.title}</p>
                <p className={cn("text-[11px] leading-relaxed", tone.tipText)}>{info.description}</p>
              </div>
            </div>
            <TooltipPrimitive.Arrow className={tone.arrow} />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}

export const statusPillClass =
  "inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30";

export default function StatusBadge({ status, label, className }: { status: string; label?: string; className?: string }) {
  const { tone } = statusStyle(status);
  const Icon = tone.icon;
  return (
    <StatusTooltip status={status}>
      <span tabIndex={0} className={cn(statusPillClass, "cursor-default", tone.pill, className)}>
        <Icon className="size-3.5 shrink-0" />
        {label ?? capitalize(status.replace("-", " "))}
      </span>
    </StatusTooltip>
  );
}
