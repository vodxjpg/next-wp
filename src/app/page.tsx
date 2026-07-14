import { getProducts } from "@/lib/products";
import { ProductGrid, SiteHeader } from "@/components/organisms";
import { ProductListTemplate } from "@/components/templates";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getProducts();
  return (
    <>
      <SiteHeader />
      <ProductListTemplate products={products.nodes} />
    </>
  );
}
