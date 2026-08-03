import type { ReactNode } from "react";

/** Reusable table wrapper (used for order line-items). */
export default function AccountTable({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full text-xs text-right border-collapse">{children}</table>
    </div>
  );
}
