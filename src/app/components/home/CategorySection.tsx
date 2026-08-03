interface CategoryStub {
  name: string;
  slug: string;
}
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";

/** Per-slug hero imagery for the category cards. Each category has its
 * own clean, minimal, on-brand image; unknown/new categories fall back to a
 * shared image. */
const CATEGORY_IMAGES: Record<string, string> = {
  bras: "/images/categories/bras.jpg",
  panties: "/images/categories/panties.jpg",
  "lingerie-sets": "/images/categories/lingerie-sets.jpg",
  sleepwear: "/images/categories/sleepwear.jpg",
  "bodysuits-hosiery": "/images/categories/bodysuits-hosiery.jpg",
  sportswear: "/images/categories/sportswear.jpg",
  accessories: "/images/categories/accessories.jpg",
};

const CATEGORY_ICONS: Record<string, string> = {
  bras: "",
  panties: "",
  sleepwear: "",
  "lingerie-sets": "",
};

const FALLBACK_IMAGE = "/images/HeroImg.jpg";

/**
 * Category navigation cards linking into the filtered shop. The card design
 * is identical to the previous static section, but the categories themselves
 * are read live from the database so the homepage always mirrors the real
 * category tree (main categories only — subcategories live in the menus).
 */
export default async function CategorySection() {
  const categories = await prisma.category.findMany({
    where: { parentId: null },
    select: { name: true, slug: true },
    orderBy: { sortOrder: "asc" },
  });

  const visible = categories.length > 0 ? categories.slice(0, 8) : [];

  if (visible.length === 0) {
    return null;
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <div className="text-center mb-8 md:mb-12">
        <h2 className="text-xl sm:text-2xl font-light tracking-wider text-[#1A1A1A] font-serif border-b-2 border-[#ECE7E3] pb-4 max-w-sm mx-auto">
          دسته‌بندی محصولات
        </h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
        {visible.map((cat: CategoryStub) => (
          <Link
            href={`/shop/${cat.slug}`}
            key={cat.slug}
            className="group flex flex-col items-center gap-3 md:gap-4 cursor-pointer touch-press-card"
          >
            <div className="w-full aspect-4/5 bg-[#FAF8F6] overflow-hidden rounded-[20px] shadow-sm group-hover:shadow-md transition-shadow relative border border-[#ECE7E3]/30">
              <Image
                src={CATEGORY_IMAGES[cat.slug] ?? FALLBACK_IMAGE}
                alt={`خرید ${cat.name} — مجموعه لباس زیر باکیفیت`}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105"
              />
            </div>
            <span className="bg-[#FAF8F6] border border-[#ECE7E3] text-[#1A1A1A] px-5 py-2 rounded-full text-xs font-semibold group-hover:border-[#D9A8A0] group-hover:text-[#D9A8A0] transition-colors flex items-center gap-1.5 shadow-sm">
              <span aria-hidden="true">{CATEGORY_ICONS[cat.slug] ?? ""}</span>
              {cat.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
