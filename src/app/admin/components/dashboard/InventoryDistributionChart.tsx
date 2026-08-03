import type { DashboardCategoryInventory } from "@/lib/types";
import { formatCount } from "@/lib/formatPrice";

interface InventoryDistributionChartProps {
  categories: readonly DashboardCategoryInventory[];
  currentInventory: number;
  warehouseCapacity: number;
}

const RADIUS = 44;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function InventoryDistributionChart({
  categories,
  currentInventory,
  warehouseCapacity,
}: InventoryDistributionChartProps) {
  if (categories.length === 0) {
    return (
      <div className="flex min-h-56 items-center justify-center border border-dashed border-[#ECE7E3] bg-[#FAF8F6] text-[10px] text-gray-500">
        هنوز موجودی برای نمایش در نمودار ثبت نشده است.
      </div>
    );
  }

  // Capacity is the denominator while inventory fits. If legacy/imported data
  // exceeds capacity, normalize only the SVG geometry to avoid overlapping
  // arcs; legend percentages already use quantity / configured capacity.
  const visualDenominator = Math.max(warehouseCapacity, currentInventory);
  const segments = categories.reduce<{
    items: Array<DashboardCategoryInventory & { length: number; offset: number }>;
    offset: number;
  }>(
    (accumulator, category) => {
      const length = (category.stock / visualDenominator) * CIRCUMFERENCE;
      return {
        items: [
          ...accumulator.items,
          { ...category, length, offset: accumulator.offset },
        ],
        offset: accumulator.offset + length,
      };
    },
    { items: [], offset: 0 },
  ).items;

  return (
    <div className="grid items-center gap-6 sm:grid-cols-[12rem_1fr]">
      <div
        className="relative mx-auto size-48"
        role="img"
        aria-label="نمودار توزیع موجودی انبار بر اساس دسته‌های اصلی فروشگاه"
      >
        <svg className="size-full -rotate-90" viewBox="0 0 112 112" aria-hidden="true">
          <circle cx="56" cy="56" r={RADIUS} fill="none" stroke="#F3F0ED" strokeWidth="15" />
          {segments.map((segment, index) => (
            <circle
              key={segment.categoryId}
              className="inventory-doughnut-segment"
              cx="56"
              cy="56"
              r={RADIUS}
              fill="none"
              stroke={segment.color}
              strokeWidth="15"
              strokeDasharray={`${Math.max(0, segment.length - 1.5)} ${CIRCUMFERENCE}`}
              strokeDashoffset={-segment.offset}
              style={{ animationDelay: `${index * 90}ms` }}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <strong className="font-serif text-xl text-[#1A1A1A]">
            {formatCount(currentInventory)}
          </strong>
          <span className="text-[9px] text-gray-500">کالای موجود</span>
        </div>
      </div>

      <ul className="space-y-2.5" aria-label="راهنمای دسته‌بندی موجودی">
        {categories.map((category) => (
          <li key={category.categoryId} className="flex items-center justify-between gap-3 text-[10px]">
            <span className="flex min-w-0 items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: category.color }} />
              <span className="truncate font-semibold text-[#1A1A1A]">{category.categoryName}</span>
            </span>
            <span className="shrink-0 font-mono text-gray-500">
              {formatCount(category.stock)} عدد · {formatCount(category.capacityPercentage, { maximumFractionDigits: 1 })}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
