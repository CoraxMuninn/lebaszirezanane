"use client";

import { Copy, Truck } from "lucide-react";
import { toast } from "sonner";
import {
  ORDER_STATUS_LABELS,
  SHIPPING_STATUS_LABELS,
  normalizeOrderStatus,
  getStatusTone,
  type ShippingStatus,
} from "@/lib/orderStatus";

interface OrderTrackingPanelProps {
  /** Order status exactly as stored/served — same value the admin panel reads. */
  status: string;
  /** Shipping status exactly as stored/served — same value the admin panel reads. */
  shippingStatus: string;
  trackingCode: string | null;
}

const orderLabel = (value: string) => {
  const normalized = normalizeOrderStatus(value);
  return normalized ? ORDER_STATUS_LABELS[normalized] : value;
};

const shippingLabel = (value: string) =>
  value in SHIPPING_STATUS_LABELS ? SHIPPING_STATUS_LABELS[value as ShippingStatus] : value;

/**
 * Customer-facing shipment panel for a single order.
 *
 * It renders the *same* `status` / `shippingStatus` / `trackingCode` values the
 * admin order dialog shows (shared labels and tones live in `@/lib/orderStatus`),
 * so the two views can never disagree. No order state is derived or duplicated
 * here — this component only formats what the server already sent.
 */
export default function OrderTrackingPanel({
  status,
  shippingStatus,
  trackingCode,
}: OrderTrackingPanelProps) {
  const code = trackingCode?.trim() || "";
  const dispatched = shippingStatus === "Shipped" || shippingStatus === "Delivered";

  const copyTracking = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("کد رهگیری مرسوله کپی شد.");
    } catch {
      toast.error("کپی کد در این مرورگر ممکن نبود.");
    }
  };

  return (
    <section className="sharp-corners border border-[#ECE7E3] bg-[#FAF8F6] p-3.5 min-[1025px]:p-4">
      <h4 className="mb-2.5 flex items-center gap-2 text-xs font-bold text-[#1A1A1A] min-[1025px]:mb-3">
        <Truck size={14} className="text-[#B97970]" aria-hidden="true" />
        وضعیت ارسال سفارش
      </h4>

      <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 min-[1025px]:gap-3">
        <div className="flex items-center justify-between gap-2 sm:justify-start">
          <dt className="text-[11px] text-[#6F6F6F]">وضعیت سفارش:</dt>
          <dd>
            <span className={`sharp-corners px-2.5 py-1 text-[11px] font-semibold ${getStatusTone(status)}`}>
              {orderLabel(status)}
            </span>
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2 sm:justify-start">
          <dt className="text-[11px] text-[#6F6F6F]">وضعیت مرسوله:</dt>
          <dd>
            <span
              className={`sharp-corners px-2.5 py-1 text-[11px] font-semibold ${getStatusTone(shippingStatus)}`}
            >
              {shippingLabel(shippingStatus)}
            </span>
          </dd>
        </div>
      </dl>

      <div className="mt-2.5 border-t border-[#ECE7E3] pt-2.5 min-[1025px]:mt-3 min-[1025px]:pt-3">
        {code ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-[#6F6F6F]">کد رهگیری مرسوله:</span>
              <strong className="sharp-corners border border-[#ECE7E3] bg-white px-2.5 py-1 font-mono text-xs text-[#1A1A1A]">
                {code}
              </strong>
              <button
                type="button"
                onClick={() => void copyTracking()}
                aria-label="کپی کد رهگیری مرسوله"
                className="inline-flex size-9 items-center justify-center text-gray-400 transition-colors hover:text-[#B97970]"
              >
                <Copy size={13} aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-[11px] leading-6 text-[#6F6F6F]">
              با استفاده از این کد می‌توانید وضعیت مرسوله خود را در سامانه رهگیری شرکت پست پیگیری کنید.{" "}
              <a
                href="https://tracking.post.ir"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#B97970] underline-offset-4 hover:underline"
              >
                رهگیری مرسولات پست
              </a>
            </p>
          </>
        ) : (
          <p className="text-[11px] leading-6 text-[#6F6F6F]">
            {dispatched
              ? "مرسوله شما ارسال شده است؛ کد رهگیری به‌زودی ثبت و در همین بخش نمایش داده می‌شود."
              : "پس از تحویل سفارش به پست، کد رهگیری مرسوله در همین بخش نمایش داده می‌شود."}
          </p>
        )}
      </div>
    </section>
  );
}
