import { AlertTriangle, RefreshCw } from "lucide-react";

/**
 * Shared loading / error primitives so every admin tab speaks the same
 * language instead of each one inventing its own grey box.
 */

/** Row-shaped shimmer that matches the density of the admin tables. */
export function AdminTableSkeleton({ rows = 6, label = "در حال بارگذاری اطلاعات" }: { rows?: number; label?: string }) {
  return (
    <div className="space-y-2 border border-[#ECE7E3] p-3" role="status" aria-live="polite" aria-label={label}>
      <div className="skeleton-shimmer h-8 w-full" />
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="skeleton-shimmer h-10 w-full opacity-90" />
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}

/** Block shimmer for card/panel regions. */
export function AdminBlockSkeleton({ className = "h-52", label = "در حال بارگذاری" }: { className?: string; label?: string }) {
  return (
    <div className={`skeleton-shimmer ${className}`} role="status" aria-live="polite" aria-label={label}>
      <span className="sr-only">{label}</span>
    </div>
  );
}

/** Inline, retryable error panel. */
export function AdminErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 border border-red-200 bg-red-50/70 p-4 text-[11px] text-red-700 sm:flex-row sm:items-center sm:justify-between"
    >
      <span className="flex items-center gap-2">
        <AlertTriangle size={15} className="shrink-0" />
        {message}
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-9 items-center gap-1.5 border border-red-300 bg-white px-3 font-semibold text-red-700 transition-colors hover:bg-red-100"
        >
          <RefreshCw size={13} />
          تلاش دوباره
        </button>
      )}
    </div>
  );
}
