"use client";

import { useShop } from "../ShopContext";
import ProductCard from "./ProductCard";
import EmptyResults from "./EmptyResults";

export default function ProductGrid() {
  const { products } = useShop();

  if (products.length === 0) {
    return <EmptyResults />;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
