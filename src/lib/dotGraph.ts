// Turns dated events (payments, enrollments, submissions...) into the datasets
// used by DotGraphCard: the previous period (light dots) next to the current one (dark dots).

import type { DotColumn, DotDataset } from "@/components/ui/dot-graph-card";

export type DotEvent = { date: string; value: number };
export type DotTab = "weekly" | "monthly" | "quarterly";

export const dotTabs: { value: DotTab; label: string }[] = [
  { value: "weekly", label: "Week" },
  { value: "monthly", label: "Month" },
  { value: "quarterly", label: "Quarter" },
];

// How each tab is cut into columns
const periods: Record<DotTab, { bucketDays: number; buckets: number; previous: string; current: string }> = {
  weekly: { bucketDays: 1, buckets: 7, previous: "Last week", current: "This week" },
  monthly: { bucketDays: 2, buckets: 15, previous: "Last month", current: "This month" },
  quarterly: { bucketDays: 7, buckets: 13, previous: "Last quarter", current: "This quarter" },
};

const DAY = 24 * 60 * 60 * 1000;

function shortDate(time: number) {
  return new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function buildDataset(events: DotEvent[], tab: DotTab, format: (value: number) => string): DotDataset {
  const { bucketDays, buckets, previous, current } = periods[tab];
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const size = bucketDays * DAY;
  const start = end.getTime() - size * buckets * 2;

  const totals = Array.from({ length: buckets * 2 }, () => 0);
  events.forEach((event) => {
    const time = new Date(event.date.length === 10 ? `${event.date}T12:00:00` : event.date).getTime();
    const index = Math.floor((time - start) / size);
    if (index >= 0 && index < totals.length) totals[index] += event.value;
  });

  const columns: DotColumn[] = totals.map((value, index) => ({
    value,
    tone: index < buckets ? "light" : "dark",
    label: shortDate(start + index * size + size / 2),
    detail: format(value),
  }));

  const previousTotal = totals.slice(0, buckets).reduce((a, b) => a + b, 0);
  const currentTotal = totals.slice(buckets).reduce((a, b) => a + b, 0);

  return {
    total: currentTotal,
    change: previousTotal ? Math.round(((currentTotal - previousTotal) / previousTotal) * 100) : undefined,
    labelLeft: `${previous} ${format(previousTotal)}`,
    labelRight: `${current} ${format(currentTotal)}`,
    columns,
  };
}

export function buildDotDatasets(events: DotEvent[], format: (value: number) => string = String): Record<DotTab, DotDataset> {
  return {
    weekly: buildDataset(events, "weekly", format),
    monthly: buildDataset(events, "monthly", format),
    quarterly: buildDataset(events, "quarterly", format),
  };
}
