import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import EmptyState from "./EmptyState";

export type Column<T> = {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
};

type Props<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  emptyTitle?: string;
  emptyMessage?: string;
};

// Simple responsive table: scrolls horizontally on small screens
export default function DataTable<T>({ columns, rows, rowKey, emptyTitle = "Nothing here yet", emptyMessage }: Props<T>) {
  if (rows.length === 0) return <EmptyState title={emptyTitle} message={emptyMessage} />;

  return (
    <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
          <tr>
            {columns.map((column) => (
              <th key={column.header} className={cn("px-4 py-3 font-semibold", column.className)}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {rows.map((row) => (
            <tr key={rowKey(row)} className="transition-colors hover:bg-neutral-50/60">
              {columns.map((column) => (
                <td key={column.header} className={cn("px-4 py-3 align-middle text-neutral-700", column.className)}>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
