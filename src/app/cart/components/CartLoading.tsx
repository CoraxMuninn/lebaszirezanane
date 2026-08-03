import { AlertCircle, RefreshCw } from "lucide-react";

export default function CartLoading({
  error = "",
  onRetry,
}: {
  error?: string;
  onRetry?: () => void;
}) {
  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center" dir="rtl" role="alert">
        <div className="border border-red-200 bg-red-50 p-7">
          <AlertCircle size={26} className="mx-auto text-red-500" />
          <h1 className="mt-3 text-sm font-bold text-[#1A1A1A]">همگام‌سازی سبد خرید انجام نشد</h1>
          <p className="mt-2 text-xs leading-6 text-red-700">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 inline-flex min-h-11 items-center gap-2 bg-[#1A1A1A] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#B97970]"
            >
              <RefreshCw size={13} /> تلاش دوباره
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12 lg:px-8"
      dir="rtl"
      role="status"
      aria-label="در حال همگام‌سازی سبد خرید"
    >
      <div className="mb-8 h-8 w-48 skeleton-shimmer" />
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-4 lg:col-span-8">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="flex h-28 gap-4 border border-[#ECE7E3] bg-white p-4">
              <div className="h-20 w-16 skeleton-shimmer" />
              <div className="flex-1 space-y-3 py-1">
                <div className="h-3 w-2/3 skeleton-shimmer" />
                <div className="h-3 w-1/3 skeleton-shimmer" />
                <div className="h-4 w-24 skeleton-shimmer" />
              </div>
            </div>
          ))}
        </div>
        <div className="h-72 border border-[#ECE7E3] skeleton-shimmer lg:col-span-4" />
      </div>
      <span className="sr-only">در حال دریافت سبد خرید امن شما...</span>
    </div>
  );
}
