"use client";

import Link from "next/link";
import { MapPin, Package, ShoppingBag } from "lucide-react";
import type { AdminCustomerProfile } from "@/lib/types";
import StatusBadge from "../orders/StatusBadge";
import AdminModal from "../shared/AdminModal";
import { formatToman, formatCount } from "@/lib/formatPrice";
import { formatIranDate } from "@/lib/formatDate";

export default function CustomerProfileDialog({ customer, onClose }: { customer: AdminCustomerProfile; onClose: () => void }) {
  return (
    <AdminModal size="xl" onClose={onClose} title="پروفایل مشتری" description={`${customer.name} · ${customer.phone}`}>
        <div className="grid gap-3 sm:grid-cols-4">
          <div className="border border-[#ECE7E3] p-3"><span className="text-[9px] text-gray-400">نام</span><strong className="mt-1 block text-xs">{customer.name}</strong></div>
          <div className="border border-[#ECE7E3] p-3"><span className="text-[9px] text-gray-400">موبایل</span><strong className="mt-1 block font-mono text-xs">{customer.phone}</strong></div>
          <div className="border border-[#ECE7E3] p-3"><span className="text-[9px] text-gray-400">سفارش‌ها</span><strong className="mt-1 block text-xs">{formatToman(customer.totalOrders)}</strong></div>
          <div className="border border-[#ECE7E3] p-3"><span className="text-[9px] text-gray-400">ارزش طول عمر</span><strong className="mt-1 block text-xs">{formatToman(customer.totalSpending)} تومان</strong></div>
        </div>

        <section className="mt-5 border border-[#ECE7E3] p-4">
          <h4 className="mb-3 flex items-center gap-2 text-xs font-bold"><MapPin size={14} className="text-[#B97970]" />آدرس‌ها</h4>
          {customer.addresses.length ? <div className="grid gap-2 md:grid-cols-2">{customer.addresses.map((address) => <div key={address.id} className="bg-[#FAF8F6] p-3 text-[10px]"><strong>{address.title} — {address.receiver}</strong><p className="mt-1 leading-6">{address.province}، {address.city}، {address.address}</p><p className="font-mono">{address.phone} · {address.postalCode}</p></div>)}</div> : <p className="text-[10px] text-gray-400">آدرسی ثبت نشده است.</p>}
        </section>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <section className="border border-[#ECE7E3] p-4">
            <h4 className="mb-3 flex items-center gap-2 text-xs font-bold"><ShoppingBag size={14} className="text-[#B97970]" />تاریخچه سفارش</h4>
            <div className="max-h-72 divide-y divide-[#ECE7E3] overflow-y-auto">{customer.orders.map((order) => <div key={order.id} className="grid grid-cols-[1fr_auto] gap-2 py-2 text-[10px]"><div><strong className="font-mono">{order.id.slice(0, 8).toUpperCase()}</strong><p className="mt-1 text-gray-400">{formatIranDate(order.createdAt)} · {order.itemsCount} قلم</p></div><div className="text-left"><StatusBadge type="order" value={order.status} /><strong className="mt-1 block">{formatToman(order.totalAmount)}</strong></div></div>)}</div>
          </section>

          <section className="border border-[#ECE7E3] p-4">
            <h4 className="mb-3 flex items-center gap-2 text-xs font-bold"><Package size={14} className="text-[#B97970]" />محصولات خریداری‌شده</h4>
            <div className="max-h-72 divide-y divide-[#ECE7E3] overflow-y-auto">{customer.purchasedProducts.map((product) => <div key={product.productId} className="flex justify-between gap-3 py-2 text-[10px]"><div><Link href={`/product/${product.slug}`} className="font-semibold hover:text-[#B97970]">{product.title}</Link><p className="mt-1 text-gray-400">{formatCount(product.quantity)} عدد</p></div><strong>{formatToman(product.totalSpent)} تومان</strong></div>)}</div>
          </section>
        </div>
    </AdminModal>
  );
}
