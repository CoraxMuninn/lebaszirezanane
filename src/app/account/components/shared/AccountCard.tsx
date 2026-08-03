import type { ReactNode } from "react";

/** Reusable card container enforcing the shared `sharp-corners` design token. */
export default function AccountCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`sharp-corners ${className}`}>{children}</div>;
}
