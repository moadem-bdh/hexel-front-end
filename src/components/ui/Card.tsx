import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export default function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm", className)} {...rest} />;
}

export function CardHeader({ title, action, description }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h2 className="font-rubik text-base font-bold text-neutral-900">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}
