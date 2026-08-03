"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Package, Printer, ReceiptText, Truck, UserRound } from "lucide-react";
import type { AdminOrderDetail } from "@/lib/types";
import { getAllowedOrderTransitions, ORDER_STATUS_LABELS } from "@/lib/orderStatus";
import StatusBadge from "./StatusBadge";
import AdminModal from "../shared/AdminModal";
import { Input } from "@/components/ui/input";
import { formatToman, formatCount } from "@/lib/formatPrice";
import { formatIranDateTime } from "@/lib/formatDate";

interface OrderDetailDialogProps {
  order: AdminOrderDetail;
  updating: boolean;
  onClose: () => void;
  onUpdateStatus: (status: string, trackingCode: string) => Promise<void>;
}

export default function OrderDetailDialog({
  order,
  updating,
  onClose,
  onUpdateStatus,
}: OrderDetailDialogProps) {
  const [trackingCode, setTrackingCode] = useState(order.shipping.trackingCode ?? "");
  const [selectedStatus, setSelectedStatus] = useState(order.orderStatus);
  const transitions = getAllowedOrderTransitions(order.orderStatus, order.paymentStatus);

  return (
    <AdminModal
      size="xl"
      onClose={onClose}
      title={`جزئیات سفارش ${order.id.slice(0, 8).toUpperCase()}`}
      description={formatIranDateTime(order.createdAt)}
    >
      {/* Physical/discreet receipt request — a packing instruction, so it is
          surfaced at the top of the order rather than buried in the shipping
          panel. Uses the existing `discreetShipping` flag captured at checkout;
          no new field and no duplicate order logic. Kept in print output so the
          packing slip carries it too. */}
      {order.shipping.discreet && (
        <div
          role="note"
          className="mb-4 flex items-start gap-2.5 border border-[#D9A8A0] bg-[#FAF8F6] p-3 text-[11px] text-[#1A1A1A]"
        >
          <ReceiptText size={15} className="mt-0.5 shrink-0 text-[#B97970]" aria-hidden="true" />
          <div>
            <strong className="block font-bold">مشتری درخواست رسید فیزیکی کرده است</strong>
            <p className="mt-1 leading-5 text-[#6F6F6F]">
              فاکتور چاپی محرمانه همراه مرسوله ارسال شود؛ نام اقلام به صورت «البسه عمومی» درج گردد.
            </p>
          </div>
        </div>
      )}

      <div className="mb-4 flex justify-end print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-9 items-center gap-1.5 border border-[#ECE7E3] px-3 text-[11px] font-semibold transition-colors hover:border-[#D9A8A0] hover:text-[#B97970]"
        >
          <Printer size={14} aria-hidden="true" />
          چاپ فاکتور
        </button>
      </div>

        <div className="grid gap-4 md:grid-cols-3">
          <section className="border border-[#ECE7E3] p-4">
            <h4 className="mb-3 flex items-center gap-2 text-xs font-bold"><UserRound size={15} className="text-[#B97970]" />مشتری</h4>
            <dl className="space-y-2 text-[10px]">
              <div><dt className="text-gray-400">نام</dt><dd className="font-semibold">{order.customer.name}</dd></div>
              <div><dt className="text-gray-400">تلفن</dt><dd className="font-mono">{order.customer.phone}</dd></div>
              <div><dt className="text-gray-400">آدرس</dt><dd className="leading-6">{order.customer.address ? `${order.customer.address.province}، ${order.customer.address.city}، ${order.customer.address.address}` : "ثبت نشده"}</dd></div>
            </dl>
          </section>

          <section className="border border-[#ECE7E3] p-4">
            <h4 className="mb-3 flex items-center gap-2 text-xs font-bold"><ReceiptText size={15} className="text-[#B97970]" />پرداخت</h4>
            <dl className="space-y-2 text-[10px]">
              <div><dt className="text-gray-400">درگاه</dt><dd>{order.payment.gateway}</dd></div>
              <div><dt className="text-gray-400">شناسه تراکنش</dt><dd className="break-all font-mono">{order.payment.transactionId ?? "—"}</dd></div>
              <div className="flex items-center justify-between"><dt className="text-gray-400">وضعیت</dt><dd><StatusBadge type="payment" value={order.payment.status} /></dd></div>
              <div><dt className="text-gray-400">تخفیف</dt><dd>{formatToman(order.payment.discountAmount)} تومان</dd></div>
            </dl>
          </section>

          <section className="border border-[#ECE7E3] p-4">
            <h4 className="mb-3 flex items-center gap-2 text-xs font-bold"><Truck size={15} className="text-[#B97970]" />ارسال</h4>
            <dl className="space-y-2 text-[10px]">
              <div><dt className="text-gray-400">روش</dt><dd>{order.shipping.method === "ExpressPost" ? "پست پیشتاز" : order.shipping.method}</dd></div>
              <div><dt className="text-gray-400">کد رهگیری</dt><dd className="font-mono">{order.shipping.trackingCode ?? "—"}</dd></div>
              <div className="flex items-center justify-between"><dt className="text-gray-400">تحویل</dt><dd><StatusBadge type="shipping" value={order.shipping.status} /></dd></div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-gray-400">رسید فیزیکی</dt>
                <dd>
                  {order.shipping.discreet ? (
                    <span className="bg-[#FAF8F6] px-2 py-0.5 font-semibold text-[#B97970]">درخواست شده</span>
                  ) : (
                    <span className="text-gray-400">درخواست نشده</span>
                  )}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <section className="mt-5 border border-[#ECE7E3] p-4">
          <h4 className="mb-3 flex items-center gap-2 text-xs font-bold"><Package size={15} className="text-[#B97970]" />محصولات ({formatCount(order.itemsCount)} قلم)</h4>
          <div className="divide-y divide-[#ECE7E3]">
            {order.items.map((item) => (
              <div key={item.id} className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3 py-3">
                <div className="relative size-14 overflow-hidden bg-[#FAF8F6]"><Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" /></div>
                <div className="min-w-0 text-[10px]">
                  <Link href={`/product/${item.productSlug}`} className="truncate font-semibold hover:text-[#B97970]">{item.name}</Link>
                  <p className="mt-1 text-gray-500">مدل: {item.variant}</p>
                  <p className="mt-1 text-gray-500">رنگ: {item.color} · سایز: {item.size} · تعداد: {formatCount(item.quantity)}</p>
                </div>
                <div className="text-left text-[10px]"><span className="block text-gray-400">{formatToman(item.unitPrice)} × {item.quantity}</span><strong>{formatToman(item.lineTotal)} تومان</strong></div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-end border-t border-[#ECE7E3] pt-3 text-sm font-bold">جمع کل: {formatToman(order.totalAmount)} تومان</div>
        </section>

        <section className="mt-5 grid gap-3 border border-[#ECE7E3] bg-[#FAF8F6] p-4 print:hidden sm:grid-cols-[1fr_1fr_auto]">
          <label className="space-y-1 text-[10px]"><span className="block font-semibold">وضعیت سفارش</span><select value={selectedStatus} onChange={(event) => setSelectedStatus(event.target.value)} className="w-full border bg-white"><option value={order.orderStatus}>{ORDER_STATUS_LABELS[order.orderStatus as keyof typeof ORDER_STATUS_LABELS] ?? order.orderStatus}</option>{transitions.filter((status) => status !== order.orderStatus).map((status) => <option key={status} value={status}>{ORDER_STATUS_LABELS[status]}</option>)}</select></label>
          <label className="space-y-1 text-[10px]"><span className="block font-semibold">کد رهگیری</span><Input value={trackingCode} onChange={(event) => setTrackingCode(event.target.value.trim())} className="bg-white font-mono" /></label>
          <button type="button" disabled={updating} onClick={() => onUpdateStatus(selectedStatus, trackingCode)} className="min-h-11 self-end bg-[#1A1A1A] px-5 text-[11px] font-semibold text-white transition-colors hover:bg-[#D9A8A0] disabled:cursor-wait disabled:opacity-50">{updating ? "در حال ذخیره..." : "ذخیره وضعیت"}</button>
        </section>
    </AdminModal>
  );
}
