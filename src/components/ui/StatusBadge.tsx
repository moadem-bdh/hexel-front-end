import { cn } from "@/lib/utils";
import { capitalize } from "@/lib/format";

const green = "bg-emerald-50 text-emerald-700 ring-emerald-600/20";
const amber = "bg-amber-50 text-amber-700 ring-amber-600/20";
const blue = "bg-sky-50 text-sky-700 ring-sky-600/20";
const red = "bg-red-50 text-red-700 ring-red-600/20";
const grey = "bg-neutral-100 text-neutral-600 ring-neutral-500/20";

// One color per status, used for enrollments, sessions, payments, etc.
const colors: Record<string, string> = {
  approved: green,
  active: green,
  published: green,
  paid: green,
  present: green,
  graded: green,
  open: green,
  pending: amber,
  partial: amber,
  late: amber,
  submitted: blue,
  scheduled: blue,
  rejected: red,
  absent: red,
  overdue: red,
  suspended: red,
  completed: "bg-greenx/10 text-greenx ring-greenx/20",
  excused: "bg-violet-50 text-violet-700 ring-violet-600/20",
  cancelled: grey,
  draft: grey,
  archived: grey,
  inactive: grey,
  refunded: grey,
  closed: grey,
  "not-submitted": grey,
};

export default function StatusBadge({ status, label, className }: { status: string; label?: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        colors[status] ?? grey,
        className,
      )}
    >
      {label ?? capitalize(status.replace("-", " "))}
    </span>
  );
}
