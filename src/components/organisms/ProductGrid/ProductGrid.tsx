import { ProductCard } from "@/components/molecules";
import type { ProductSummary } from "@/lib/graphql/types";

export function ProductGrid({ products }: { products: ProductSummary[] }) {
  return (
    <div className="product-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
