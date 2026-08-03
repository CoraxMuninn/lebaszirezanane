"use client";

import Link from "next/link";
import ProductSlider from "@/components/ProductSlider";
import { useProduct } from "../ProductContext";

export default function RelatedProducts() {
  const { relatedProducts } = useProduct();

  if (relatedProducts.length === 0) return null;

  return (
    <section className="pt-5 lg:pt-8 border-t border-[#ECE7E3]/60">
      <div className="flex justify-between items-end mb-5 lg:mb-8 border-b border-[#ECE7E3] pb-3 lg:pb-4">
        <Link
          href="/shop"
          className="text-xs text-[#6F6F6F] hover:text-[#D9A8A0] transition-colors font-semibold"
        >
          مشاهده همه
        </Link>
        <h2 className="text-lg lg:text-xl font-light text-[#1A1A1A] font-serif">
          محصولات مرتبط
        </h2>
      </div>

      <ProductSlider
        products={relatedProducts.slice(0, 4)}
        autoplay={false}
        ariaLabel="محصولات مرتبط"
      />
    </section>
  );
}
