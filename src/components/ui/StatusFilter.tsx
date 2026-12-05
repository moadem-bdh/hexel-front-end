"use client";

import { cn } from "@/lib/utils";
import { capitalize } from "@/lib/format";
import { StatusTooltip, statusPillClass, statusStyle } from "./StatusBadge";

type Option = { value: string; label?: string; count?: number };

// Status filter as colored pills with tooltips (same look as StatusBadge).
// "all" is the neutral "show everything" pill.
export default function StatusFilter({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("flex flex-wrap items-center gap-2", className)}>
      {options.map((option) => {
        const selected = value === option.value;
        const text = option.label ?? (option.value === "all" ? "All" : capitalize(option.value.replace("-", " ")));
        const count = option.count !== undefined && <span className="rounded-full bg-white/70 px-1.5 text-[11px] font-semibold">{option.count}</span>;

        if (option.value === "all") {
          return (
            <button
              key="all"
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange("all")}
              className={cn(
                statusPillClass,
                "cursor-pointer",
                selected ? "border-greenx bg-greenx text-white" : "border-greenx/30 bg-white text-greenx hover:bg-greenx/10",
              )}
            >
              {text}
              {option.count !== undefined && <span className={cn("rounded-full px-1.5 text-[11px] font-semibold", selected ? "bg-white/20" : "bg-greenx/10")}>{option.count}</span>}
            </button>
          );
        }

        const { tone } = statusStyle(option.value);
        const Icon = tone.icon;
        return (
          <StatusTooltip key={option.value} status={option.value}>
            <button
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(selected ? "all" : option.value)}
              className={cn(statusPillClass, "cursor-pointer", tone.pill, selected ? "ring-2 ring-current/40 ring-offset-1" : "opacity-80 hover:opacity-100")}
            >
              <Icon className="size-3.5 shrink-0" />
              {text}
              {count}
            </button>
          </StatusTooltip>
        );
      })}
    </div>
  );
}
