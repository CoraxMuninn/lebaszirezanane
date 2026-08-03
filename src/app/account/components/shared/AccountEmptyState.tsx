import type { ReactNode } from "react";

/** Centered empty-state block shared by orders / addresses / wishlist. */
export default function AccountEmptyState({
  icon,
  message,
  description,
  action,
}: {
  icon: ReactNode;
  message: string;
  /** Optional supporting sentence explaining what to do next. */
  description?: string;
  /** Optional call-to-action (e.g. "مشاهده فروشگاه"). */
  action?: ReactNode;
}) {
  return (
    <div className="sharp-corners border border-dashed border-[#E5DFDB] bg-[#FAF8F6]/70 px-4 py-8 text-center text-gray-500 min-[1025px]:px-5 min-[1025px]:py-12">
      {icon}
      <p className="text-xs font-semibold text-[#1A1A1A]">{message}</p>
      {description && <p className="mx-auto mt-1.5 max-w-sm text-[11px] font-light leading-5">{description}</p>}
      {action && <div className="mt-4 flex justify-center min-[1025px]:mt-5">{action}</div>}
    </div>
  );
}
