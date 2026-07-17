import Link from "next/link";
import { Price, Badge } from "@/components/atoms";
import type { ProductSummary } from "@/lib/graphql/types";

export function ProductCard({ product }: { product: ProductSummary }) {
  return (
    <Link href={`/product/${product.slug}`} className="product-card">
      {product.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={product.image.sourceUrl}
          alt={product.image.altText ?? product.name}
          loading="lazy"
        />
      )}
      <h3>{product.name}</h3>
      {product.onSale && product.salePrice ? (
        <div className="flex items-center gap-2">
          <Price amount={parseFloat(product.salePrice)} />
          <span className="text-sm text-muted-foreground line-through">
            <Price amount={parseFloat(product.regularPrice ?? product.price)} />
          </span>
          <Badge variant="destructive">Sale</Badge>
        </div>
      ) : (
        <Price amount={parseFloat(product.price)} />
      )}
    </Link>
  );
}
