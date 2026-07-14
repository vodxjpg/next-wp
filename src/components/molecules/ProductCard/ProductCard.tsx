import Link from "next/link";
import { Price, Badge } from "@/components/atoms";
import type { ProductSummary } from "@/lib/graphql/types";

export function ProductCard({ product }: { product: ProductSummary }) {
  return (
    <Link href={`/product/${product.slug}`} className="product-card">
      {product.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={product.image.sourceUrl} alt={product.name} loading="lazy" />
      )}
      <h3>{product.name}</h3>
      <Price amount={parseFloat(product.price)} />
      {parseFloat(product.price) === 0 && <Badge>Free</Badge>}
    </Link>
  );
}
