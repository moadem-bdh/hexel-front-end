"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

// Small round icon button for table row actions (edit, delete...)
export default function IconButton({
  label,
  children,
  danger,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; children: ReactNode; danger?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors disabled:opacity-40",
        danger ? "hover:bg-red-50 hover:text-red-600" : "hover:bg-neutral-100 hover:text-greenx",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
