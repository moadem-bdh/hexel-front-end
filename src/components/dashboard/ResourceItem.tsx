"use client";

import type { ReactNode } from "react";
import { Download, ExternalLink, File, FileArchive, FileText, ImageIcon, Link2, Presentation } from "lucide-react";
import type { Resource, ResourceType } from "@/data/types";
import { formatDate, formatFileSize } from "@/lib/format";
import { downloadResource } from "@/services/mockApi";
import StatusBadge from "@/components/ui/StatusBadge";

export const resourceTypes: { value: ResourceType; label: string }[] = [
  { value: "pdf", label: "PDF document" },
  { value: "pptx", label: "PowerPoint" },
  { value: "zip", label: "ZIP archive" },
  { value: "image", label: "Image" },
  { value: "doc", label: "Document" },
  { value: "link", label: "External link" },
];

const icons: Record<ResourceType, ReactNode> = {
  pdf: <FileText className="size-5" />,
  pptx: <Presentation className="size-5" />,
  zip: <FileArchive className="size-5" />,
  image: <ImageIcon className="size-5" />,
  doc: <File className="size-5" />,
  link: <Link2 className="size-5" />,
};

export default function ResourceItem({ resource, actions, showStatus }: { resource: Resource; actions?: ReactNode; showStatus?: boolean }) {
  const label = resourceTypes.find((t) => t.value === resource.type)?.label;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-greenx/10 text-greenx">{icons[resource.type]}</div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold text-neutral-900">{resource.title}</p>
          {showStatus && <StatusBadge status={resource.status} />}
        </div>
        <p className="text-sm text-neutral-600">{resource.description}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {label} · {formatDate(resource.uploadedAt)}
          {resource.fileSize ? ` · ${formatFileSize(resource.fileSize)}` : ""}
          {resource.fileName ? ` · ${resource.fileName}` : ""}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {resource.type === "link" ? (
          <a
            href={resource.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-neutral-300 px-4 text-xs font-semibold text-neutral-800 no-underline hover:border-greenx hover:text-greenx"
          >
            <ExternalLink className="size-4" />
            Open
          </a>
        ) : (
          <button
            type="button"
            onClick={() => downloadResource(resource)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-neutral-300 px-4 text-xs font-semibold text-neutral-800 hover:border-greenx hover:text-greenx"
          >
            <Download className="size-4" />
            Download
          </button>
        )}
        {actions}
      </div>
    </div>
  );
}
