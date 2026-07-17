import Link from "next/link";
import { ProductGrid } from "@/components/organisms";
import type { ProductSummary } from "@/lib/graphql/types";

interface PageInfo {
  hasNextPage: boolean;
  endCursor: string | null;
}

export function ProductListTemplate({
  products,
  pageInfo,
  title = "Products",
}: {
  products: ProductSummary[];
  pageInfo?: PageInfo;
  title?: string;
}) {
  return (
    <main className="container mx-auto p-4">
      <h1 className="mb-4 text-2xl font-bold">{title}</h1>
      {products.length === 0 ? (
        <p className="text-muted-foreground">No products found.</p>
      ) : (
        <ProductGrid products={products} />
      )}
      {pageInfo?.hasNextPage && pageInfo.endCursor ? (
        <div className="mt-8 flex justify-center">
          <Link
            href={`?after=${encodeURIComponent(pageInfo.endCursor)}`}
            className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-accent"
          >
            Load more
          </Link>
        </div>
      ) : null}
    </main>
  );
}
