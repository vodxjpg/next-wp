import { getProductBySlug } from "@/lib/products";
import { Price } from "@/components/atoms";
import { AddToCart } from "@/components/product/AddToCart";
import Image from "next/image";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const amount = parseFloat(product.price);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-4 text-2xl font-semibold">{product.name}</h1>
      {product.image ? (
        <Image
          src={product.image.sourceUrl}
          alt={product.name}
          width={800}
          height={600}
          unoptimized
          className="mb-6 w-full rounded-lg object-cover"
        />
      ) : null}
      <Price amount={Number.isNaN(amount) ? 0 : amount} />
      <div className="mt-6">
        <AddToCart productId={product.id} />
      </div>
    </main>
  );
}
