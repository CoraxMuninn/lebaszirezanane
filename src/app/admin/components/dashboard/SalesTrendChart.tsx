import type { DashboardMonthlySale } from "@/lib/types";
import { formatToman } from "@/lib/formatPrice";

interface SalesTrendChartProps {
  months: DashboardMonthlySale[];
}

function compactToman(value: number): string {
  return new Intl.NumberFormat("fa-IR", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export default function SalesTrendChart({ months }: SalesTrendChartProps) {
  const maximum = Math.max(...months.map((month) => month.revenue), 0);

  return (
    <div className="overflow-x-auto pb-1">
      <div className="grid min-w-[42rem] grid-cols-12 items-end gap-2" style={{ height: "15rem" }}>
        {months.map((month) => {
          const percentage = maximum > 0 ? (month.revenue / maximum) * 100 : 0;
          return (
            <div key={month.key} className="flex h-full flex-col items-center justify-end gap-2">
              <span className="text-[8px] font-medium text-gray-500" title={`${formatToman(month.revenue)} تومان`}>
                {month.revenue > 0 ? compactToman(month.revenue) : "۰"}
              </span>
              <div className="flex h-44 w-full items-end bg-[#FAF8F6]">
                <div
                  className="dashboard-sales-bar w-full bg-gradient-to-t from-[#C98E84] to-[#E8C5BF]"
                  style={{ height: month.revenue > 0 ? `${Math.max(4, percentage)}%` : "0%" }}
                  aria-label={`${month.label}: ${formatToman(month.revenue)} تومان`}
                />
              </div>
              <span className="text-[9px] text-[#6F6F6F]">{month.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
