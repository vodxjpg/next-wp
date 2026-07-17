import { getProducts, getProductCategories } from "@/lib/products";
import { ProductListTemplate } from "@/components/templates";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ after?: string }>;
};

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { after } = await searchParams;

  const [result, categories] = await Promise.all([
    getProducts({ first: 12, after, category: slug }),
    getProductCategories(),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  return (
    <ProductListTemplate
      products={result.nodes}
      pageInfo={result.pageInfo}
      title={category.name}
    />
  );
}
