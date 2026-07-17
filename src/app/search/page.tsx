import { getProducts } from "@/lib/products";
import { ProductListTemplate } from "@/components/templates";
import { SearchForm } from "@/components/store/SearchForm";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ q?: string; after?: string }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const { q, after } = await searchParams;
  const query = q?.trim() ?? "";

  const result = query
    ? await getProducts({ first: 12, after, search: query })
    : { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } };

  return (
    <main className="container mx-auto p-4">
      <h1 className="mb-4 text-2xl font-bold">Search</h1>
      <SearchForm initialQuery={query} />
      {query ? (
        <div className="mt-6">
          <ProductListTemplate
            products={result.nodes}
            pageInfo={result.pageInfo}
            title={`Results for “${query}”`}
          />
        </div>
      ) : null}
    </main>
  );
}
