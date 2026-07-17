"use client";
import { useState } from "react";
import Link from "next/link";
import { Badge, Button, Price } from "@/components/atoms";
import { QuantityStepper } from "@/components/molecules/QuantityStepper/QuantityStepper";
import { useAddToCart } from "@/hooks/useCart";
import type { ProductDetail, ProductImage } from "@/lib/graphql/types";

function stockLabel(status: ProductDetail["stockStatus"]): string {
  switch (status) {
    case "IN_STOCK":
      return "In stock";
    case "ON_BACKORDER":
      return "Available on backorder";
    case "OUT_OF_STOCK":
      return "Out of stock";
    default:
      return "";
  }
}

export function ProductView({ product }: { product: ProductDetail }) {
  const images: ProductImage[] = [
    ...(product.image ? [product.image] : []),
    ...product.galleryImages,
  ];
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [variationId, setVariationId] = useState<string | undefined>(
    product.type === "VARIABLE" ? product.variations[0]?.id : undefined,
  );

  const addToCart = useAddToCart();
  const selectedVariation = product.variations.find((v) => v.id === variationId);
  const price = selectedVariation?.price || product.salePrice || product.price;
  const regular = product.regularPrice ?? product.price;
  const outOfStock = product.stockStatus === "OUT_OF_STOCK";
  const productId = product.databaseId ? String(product.databaseId) : product.id;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <nav className="mb-4 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        {product.categories.map((c) => (
          <span key={c.id}>
            {" / "}
            <Link href={`/category/${c.slug}`} className="hover:text-primary">
              {c.name}
            </Link>
          </span>
        ))}
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        <div>
          {images.length > 0 ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={images[activeImage]?.sourceUrl}
                alt={images[activeImage]?.altText ?? product.name}
                className="mb-4 w-full rounded-lg object-cover"
              />
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {images.map((img, i) => (
                    <button
                      key={img.sourceUrl + i}
                      type="button"
                      onClick={() => setActiveImage(i)}
                      className="h-16 w-16 overflow-hidden rounded border"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.sourceUrl} alt={img.altText ?? ""} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : null}
        </div>

        <div>
          <h1 className="mb-2 text-2xl font-semibold">{product.name}</h1>

          <div className="mb-4 flex items-center gap-2">
            {product.onSale && product.salePrice ? (
              <>
                <Price amount={parseFloat(product.salePrice)} />
                <span className="text-sm text-muted-foreground line-through">
                  <Price amount={parseFloat(regular)} />
                </span>
                <Badge variant="destructive">Sale</Badge>
              </>
            ) : (
              <Price amount={parseFloat(price)} />
            )}
          </div>

          {product.stockStatus && (
            <p className="mb-4 text-sm text-muted-foreground">{stockLabel(product.stockStatus)}</p>
          )}

          {product.shortDescription && (
            <p className="mb-4 text-sm text-muted-foreground">{product.shortDescription}</p>
          )}

          {product.type === "VARIABLE" && product.variations.length > 0 && (
            <div className="mb-4">
              <p className="mb-2 text-sm font-medium">Variation</p>
              <div className="flex flex-wrap gap-2">
                {product.variations.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVariationId(v.id)}
                    className={`rounded-md border px-3 py-1 text-sm ${
                      variationId === v.id ? "border-primary bg-accent" : "border-border"
                    }`}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mb-4 flex items-center gap-4">
            <QuantityStepper value={qty} onChange={setQty} min={1} />
          </div>

          <Button
            onClick={() =>
              addToCart.mutate({
                productId,
                qty,
                variationId,
              })
            }
            disabled={outOfStock || addToCart.isPending}
          >
            {outOfStock
              ? "Out of stock"
              : addToCart.isPending
                ? "Adding…"
                : "Add to cart"}
          </Button>
          {addToCart.isError && (
            <p className="mt-2 text-sm text-destructive">
              Could not add to cart. Please try again.
            </p>
          )}

          {product.description && (
            <div
              className="prose mt-8 max-w-none text-sm"
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          )}
        </div>
      </div>
    </main>
  );
}
