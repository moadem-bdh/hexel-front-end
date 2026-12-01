"use client";

import { cn } from "@/lib/utils";

type Tab = { value: string; label: string; count?: number };

// Pill tabs, same look as the auth form tabs
export default function Tabs({ tabs, value, onChange }: { tabs: Tab[]; value: string; onChange: (value: string) => void }) {
  return (
    <div className="mb-5 flex w-full gap-1 overflow-x-auto rounded-xl bg-neutral-100 p-1 sm:w-fit" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={cn(
            "flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-1.5 text-sm font-medium transition-colors",
            value === tab.value ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-700",
          )}
        >
          {tab.label}
          {tab.count !== undefined && <span className="rounded-full bg-neutral-200 px-1.5 text-xs text-neutral-700">{tab.count}</span>}
        </button>
      ))}
    </div>
  );
}
