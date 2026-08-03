"use client";

import { useRouter } from "next/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import { useShop } from "../ShopContext";

export default function FeaturedFilter() {
  const { onlyFeatured, buildQueryUrl } = useShop();
  const router = useRouter();

  const handleCheckedChange = (checked: boolean) => {
    router.push(buildQueryUrl({ featured: checked, page: 1 }));
  };

  return (
    <label dir="rtl" className="flex items-center gap-3 cursor-pointer group">
      <Checkbox
        id="featured-filter"
        checked={onlyFeatured}
        onCheckedChange={handleCheckedChange}
        aria-label="فقط محصولات ویژه"
      />
      <span className="text-xs font-light text-[#1A1A1A] group-hover:text-[#D9A8A0] transition-colors select-none">
        فقط محصولات ویژه
      </span>
    </label>
  );
}
