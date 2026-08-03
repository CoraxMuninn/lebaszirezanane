import React from "react";

/**
 * Reusable panel card used across the admin dashboard (stat cards, analytics
 * panels, review cards, etc.). Mirrors the original inline
 * `border border-[#ECE7E3] sharp-corners shadow-sm` panel styling.
 */
export default function AdminCard({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`border border-[#ECE7E3] sharp-corners shadow-sm ${className}`}>
      {children}
    </div>
  );
}
