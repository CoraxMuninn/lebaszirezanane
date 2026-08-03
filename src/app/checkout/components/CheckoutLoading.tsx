import { AlertCircle, RefreshCw } from "lucide-react";

export default function CheckoutLoading({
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
          <AlertCircle size={24} className="mx-auto text-red-500" />
          <p className="mt-3 text-xs leading-6 text-red-700">{error}</p>
          {onRetry && (
            <button type="button" onClick={onRetry} className="mt-4 inline-flex min-h-11 items-center gap-2 bg-[#1A1A1A] px-5 text-xs font-semibold text-white">
              <RefreshCw size={13} /> تلاش دوباره
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="py-24 text-center" role="status" aria-label="در حال آماده‌سازی تسویه حساب">
      <div className="inline-block size-8 animate-spin rounded-full border-4 border-[#D9A8A0] border-t-transparent" />
      <p className="mt-2 text-xs text-[#6F6F6F]">در حال آماده‌سازی امن اطلاعات خرید...</p>
    </div>
  );
}
