import React from "react";
import { Inbox } from "lucide-react";

/** Consistent, responsive empty state for all admin collections. */
export default function AdminEmptyState({
  title,
  description,
  icon,
  action,
}: {
  title: string;
  description?: string;
  /** Optional custom icon; defaults to an inbox glyph. */
  icon?: React.ReactNode;
  /** Optional primary call-to-action (e.g. "افزودن محصول"). */
  action?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center border border-dashed border-[#E5DFDB] bg-[#FAF8F6]/70 px-5 py-10 text-center text-xs font-light text-[#6F6F6F]">
      <span className="mb-3 flex size-10 items-center justify-center rounded-full bg-white text-[#B97970] shadow-sm">
        {icon ?? <Inbox size={18} />}
      </span>
      <p className="font-semibold text-[#1A1A1A]">{title}</p>
      {description && <p className="mt-1 max-w-md leading-5 text-[#6F6F6F]">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
