"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useShop } from "../ShopContext";
import type { CategoryPayload } from "@/lib/types";

function CategorySelect({
  cat,
  categorySlug,
  buildQueryUrl,
}: {
  cat: CategoryPayload;
  categorySlug: string;
  buildQueryUrl: (
    newParams: Record<string, string | number | null | boolean>,
  ) => string;
}) {
  const router = useRouter();

  // The filter dropdown lists ONLY subcategories (children) of this parent
  // category. Parent/root categories are excluded — they can't be selected as a
  // filter option. Each option keeps its parent context for clarity
  // («سوتین / فنردار» instead of a bare «فنردار»).
  const options = useMemo(() => {
    const subcategories = cat.children || [];
    return subcategories.map((sub) => ({
      value: sub.slug,
      label: `${cat.name} / ${sub.name}`,
    }));
  }, [cat]);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === categorySlug) || null,
    [options, categorySlug],
  );

  const selectedValue = selectedOption ? selectedOption.value : "";
  const selectedLabel = selectedOption
    ? selectedOption.label
    : ` انتخاب ${cat.name}`;

  const handleValueChange = (value: string | null) => {
    if (!value) return;
    router.push(buildQueryUrl({ category: value, page: 1 }));
  };

  // A parent with no subcategories has nothing to filter on, so its dropdown is
  // not rendered at all. (Guard lives in the render output, after all hooks.)
  if (options.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <label
        htmlFor={`category-select-${cat.slug}`}
        className="block text-xs font-bold text-[#1A1A1A] border-r-2 border-[#D9A8A0] pr-2"
      >
        {cat.name}
      </label>
      <Select dir="rtl" value={selectedValue} onValueChange={handleValueChange}>
        <SelectTrigger
          id={`category-select-${cat.slug}`}
          className="w-full"
          dir="rtl"
        >
          <SelectValue placeholder={selectedLabel} />
        </SelectTrigger>
        <SelectContent dir="rtl">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} dir="rtl">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export default function CategoryFilter() {
  const { categories, categorySlug, buildQueryUrl } = useShop();

  return (
    <div dir="rtl" className="flex flex-col gap-6">
      {categories.map((cat) => (
        <CategorySelect
          key={cat.id}
          cat={cat}
          categorySlug={categorySlug}
          buildQueryUrl={buildQueryUrl}
        />
      ))}
    </div>
  );
}
