"use client";

// Dot Graph Card
// Inspired by Cue Foundations "Dot Graph Card" (cue174), rebuilt for this project:
// React-rendered (no innerHTML), driven by props, responsive, and using the Hexel green.
// Columns of dots: light = previous period, dark = current period.
// Hover a column to highlight it and see its tooltip.

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import useCountUp from "@/hooks/useCountUp";

export type DotColumn = {
  value: number;
  label: string; // tooltip label, e.g. "Mon 12"
  detail: string; // tooltip value, e.g. "$420"
  tone: "light" | "dark";
};

export type DotDataset = {
  total: number; // big number in the header (current period)
  change?: number; // % change vs previous period
  labelLeft: string;
  labelRight: string;
  columns: DotColumn[];
};

type Props<T extends string> = {
  title: string;
  datasets: Record<T, DotDataset>;
  tabs: { value: T; label: string }[];
  defaultTab: T;
  formatValue?: (value: number) => string;
  className?: string;
};

const MAX_DOTS = 12;

export default function DotGraphCard<T extends string>({ title, datasets, tabs, defaultTab, formatValue = String, className }: Props<T>) {
  const [tab, setTab] = useState<T>(defaultTab);
  const [hovered, setHovered] = useState<{ index: number; left: number } | null>(null);
  const graphRef = useRef<HTMLDivElement>(null);

  const dataset = datasets[tab];
  const total = useCountUp(dataset.total);
  const max = Math.max(...dataset.columns.map((c) => c.value), 1);
  const firstDark = dataset.columns.findIndex((c) => c.tone === "dark");
  const hoveredColumn = hovered ? dataset.columns[hovered.index] : null;

  function handleEnter(index: number, element: HTMLDivElement) {
    // column position inside the graph + the graph's own offset in the card body
    setHovered({ index, left: element.offsetLeft + element.offsetWidth / 2 + (graphRef.current?.offsetLeft ?? 0) });
  }

  return (
    <div className={cn("flex flex-col overflow-hidden rounded-3xl border border-[#eaeaea] bg-[#fafafa] shadow-[0_10px_30px_rgba(0,0,0,0.04)]", className)}>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 px-6 pb-5 pt-6 sm:px-8">
        <div className="flex flex-col gap-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.5px] text-neutral-500">{title}</p>
          <p className="flex items-baseline gap-2 text-[40px] font-light leading-none tracking-tight text-neutral-900">
            {formatValue(total)}
            {dataset.change !== undefined && (
              <span className={cn("text-sm font-medium", dataset.change >= 0 ? "text-greenx" : "text-red-600")}>
                {dataset.change >= 0 ? "+" : ""}
                {dataset.change}%
              </span>
            )}
          </p>
        </div>
        <div className="flex gap-4 pt-1">
          {tabs.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setTab(item.value)}
              className={cn(
                "cursor-pointer text-[11px] font-medium uppercase tracking-[0.5px] transition-colors",
                tab === item.value ? "text-neutral-900" : "text-neutral-400 hover:text-neutral-600",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-px w-full bg-[#eaeaea]" />

      {/* Graph */}
      <div className="relative px-6 pb-6 pt-8 sm:px-8">
        {hoveredColumn && (
          <div
            className="pointer-events-none absolute top-3 z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-neutral-900 px-2.5 py-1.5 text-[11px] font-medium text-white shadow-lg"
            style={{ left: hovered?.left }}
          >
            {hoveredColumn.label} <span className="ml-1 text-neutral-400">{hoveredColumn.detail}</span>
          </div>
        )}

        {/* key={tab}: replays the pop-in animation when the tab changes */}
        <div
          key={tab}
          ref={graphRef}
          className="group/graph relative flex h-[120px] items-end gap-[5px] [mask-image:linear-gradient(to_right,black_85%,transparent_100%)]"
          onMouseLeave={() => setHovered(null)}
        >
          {dataset.columns.map((column, colIndex) => {
            // at least one dot per column so empty days still show
            const dots = column.value === 0 ? 1 : Math.max(1, Math.round((column.value / max) * MAX_DOTS));
            return (
              <div
                key={colIndex}
                onMouseEnter={(e) => handleEnter(colIndex, e.currentTarget)}
                className="group/col -mt-5 flex cursor-crosshair flex-col-reverse gap-[5px] pt-5 transition-opacity duration-300 group-hover/graph:opacity-25 hover:!opacity-100"
              >
                {Array.from({ length: dots }, (_, i) => (
                  <span
                    key={i}
                    className={cn(
                      "dgc-dot block size-1 rounded-full group-hover/col:scale-[1.4]",
                      column.tone === "dark" ? "bg-greenx" : "bg-neutral-300",
                      column.value === 0 && "bg-neutral-200",
                    )}
                    style={{ animationDelay: `${colIndex * 0.02 + i * 0.04}s` }}
                  />
                ))}
              </div>
            );
          })}
        </div>

        {/* Period labels: the right one starts where the current period starts */}
        <div className="relative mt-4 h-4 text-[11px] font-medium uppercase tracking-[0.5px]">
          <span className="absolute left-0 text-neutral-400">{dataset.labelLeft}</span>
          <span className="absolute text-neutral-900" style={{ left: `${(Math.max(firstDark, 0) / dataset.columns.length) * 100}%` }}>
            {dataset.labelRight}
          </span>
        </div>
      </div>
    </div>
  );
}
