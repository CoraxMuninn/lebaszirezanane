import ProductSlider from "@/components/ProductSlider";
import type { StorefrontProduct } from "@/lib/types";

interface ProductShowcaseProps {
  title: string;
  products: StorefrontProduct[];
  isBestSeller?: boolean;
}

export default function ProductShowcase({
  title,
  products,
  isBestSeller = false,
}: ProductShowcaseProps) {
  // `ProductSlider` returns null for an empty list, which previously left this
  // section rendering a heading, a divider and the surrounding vertical rhythm
  // with nothing under it (e.g. a store with no `featured` products yet).
  // Skipping the whole section keeps the page honest and avoids a dead gap.
  if (products.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-7xl overflow-hidden px-4 sm:px-6 lg:px-8">
      <div className="mb-8 text-center md:mb-12">
        <h2 className="mx-auto max-w-sm border-b-2 border-[#ECE7E3] pb-4 font-serif text-xl font-light tracking-wider text-[#1A1A1A] sm:text-2xl">
          {title}
        </h2>
      </div>
      <ProductSlider
        products={products}
        isBestSeller={isBestSeller}
        ariaLabel={title}
      />
    </section>
  );
}
