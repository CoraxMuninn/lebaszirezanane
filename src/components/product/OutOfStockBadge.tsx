import { CircleSlash2 } from "lucide-react";

interface OutOfStockBadgeProps {
  placement?: "overlay" | "inline";
  className?: string;
  overlayClassName?: string;
}

/** Presentation-only unavailable marker shared by every product surface. */
export default function OutOfStockBadge({
  placement = "inline",
  className = "",
  overlayClassName = "",
}: OutOfStockBadgeProps) {
  const badge = (
    <span
      role="status"
      className={`inline-flex items-center justify-center gap-1.5 border border-white/25 bg-[#1A1A1A]/88 px-3 py-1.5 text-[9px] font-bold tracking-wide text-white shadow-lg backdrop-blur-md ${className}`}
    >
      <CircleSlash2 size={11} aria-hidden="true" />
      ناموجود
    </span>
  );

  if (placement === "overlay") {
    return (
      <div className={`pointer-events-none absolute z-20 flex justify-center ${overlayClassName || "inset-x-3 bottom-3"}`}>
        {badge}
      </div>
    );
  }

  return badge;
}
