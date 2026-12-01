import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";

export default function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn("flex size-9 shrink-0 items-center justify-center rounded-full bg-greenx text-xs font-bold text-white", className)}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
