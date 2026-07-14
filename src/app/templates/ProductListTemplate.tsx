import { ProductGrid } from "@/components/organisms";
import type { ProductSummary } from "@/lib/graphql/types";

export function ProductListTemplate({ products }: { products: ProductSummary[] }) {
  return (
    <main className="container mx-auto p-4">
      <h1 className="mb-4 text-2xl font-bold">Products</h1>
      <ProductGrid products={products} />
    </main>
  );
}
