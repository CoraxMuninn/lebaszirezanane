import { Boxes, Warehouse } from "lucide-react";
import type { DashboardMetrics } from "@/lib/types";
import { formatCount } from "@/lib/formatPrice";

interface InventoryCapacityChartProps {
  metrics: Pick<
    DashboardMetrics,
    "warehouseCapacity" | "currentInventory" | "remainingCapacity" | "usedCapacityPercentage"
  >;
}

const RADIUS = 46;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function InventoryCapacityChart({ metrics }: InventoryCapacityChartProps) {
  const visualPercentage = Math.min(100, Math.max(0, metrics.usedCapacityPercentage));
  const dashOffset = CIRCUMFERENCE * (1 - visualPercentage / 100);
  const isOverCapacity = metrics.remainingCapacity < 0;

  return (
    <div className="grid items-center gap-6 sm:grid-cols-[11rem_1fr]">
      <div className="relative mx-auto size-44" role="img" aria-label={`درصد استفاده از ظرفیت انبار: ${metrics.usedCapacityPercentage.toFixed(1)} درصد`}>
        <svg className="size-full -rotate-90" viewBox="0 0 112 112" aria-hidden="true">
          <circle cx="56" cy="56" r={RADIUS} fill="none" stroke="#ECE7E3" strokeWidth="9" />
          <circle
            className="inventory-ring-progress"
            cx="56"
            cy="56"
            r={RADIUS}
            fill="none"
            stroke={isOverCapacity ? "#DC2626" : "#D9A8A0"}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <strong className={`font-serif text-2xl ${isOverCapacity ? "text-red-600" : "text-[#1A1A1A]"}`} dir="ltr">
            {formatCount(metrics.usedCapacityPercentage, { maximumFractionDigits: 1 })}%
          </strong>
          <span className="mt-1 text-[9px] text-gray-500">ظرفیت استفاده‌شده</span>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-[10px]">
        <div className="border border-[#ECE7E3] bg-[#FAF8F6] p-3">
          <dt className="flex items-center gap-1 text-gray-500">
            <Boxes size={13} className="text-[#B97970]" />
            موجودی فعلی
          </dt>
          <dd className="mt-2 font-mono text-base font-bold text-[#1A1A1A]">
            {formatCount(metrics.currentInventory)}
          </dd>
          <span className="text-[9px] text-gray-400">عدد کالا</span>
        </div>
        <div className={`border p-3 ${isOverCapacity ? "border-red-200 bg-red-50" : "border-[#ECE7E3] bg-[#FAF8F6]"}`}>
          <dt className="flex items-center gap-1 text-gray-500">
            <Warehouse size={13} className={isOverCapacity ? "text-red-600" : "text-[#B97970]"} />
            ظرفیت باقی‌مانده
          </dt>
          <dd className={`mt-2 font-mono text-base font-bold ${isOverCapacity ? "text-red-700" : "text-[#1A1A1A]"}`}>
            {formatCount(metrics.remainingCapacity)}
          </dd>
          <span className="text-[9px] text-gray-400">از {formatCount(metrics.warehouseCapacity)} عدد</span>
        </div>
      </dl>
    </div>
  );
}
