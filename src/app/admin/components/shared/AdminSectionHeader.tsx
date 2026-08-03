import React from "react";

/**
 * Consistent section header for every admin tab: title, optional supporting
 * line and an optional trailing action slot. Stacks on phones so long Persian
 * titles never squeeze the primary action button.
 */
export default function AdminSectionHeader({
  title,
  description,
  action,
  id,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  id?: string;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-[#ECE7E3] pb-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h2 id={id} className="text-sm font-bold text-[#1A1A1A]">
          {title}
        </h2>
        {description && <p className="mt-1 text-[10px] font-light text-[#6F6F6F]">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}
