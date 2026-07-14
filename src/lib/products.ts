import { wpGraphqlFetch } from "@/lib/wp-graphql";
import type { ProductsQuery, ProductsQueryVariables } from "@/types/wp-graphql";
import type { ProductSummary } from "@/lib/graphql/types";

const PRODUCTS_QUERY = /* GraphQL */ `
  query Products($first: Int!, $after: String) {
    products(first: $first, after: $after) {
      nodes { id name slug price image { sourceUrl } }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

const PRODUCT_BY_SLUG_QUERY = /* GraphQL */ `
  query ProductBySlug($slug: String!) {
    products(where: { slug: $slug }) {
      nodes { id name slug price image { sourceUrl } }
    }
  }
`;

export async function getProducts(first = 12, after?: string) {
  const data = await wpGraphqlFetch<ProductsQuery, ProductsQueryVariables>(
    PRODUCTS_QUERY,
    { first, after },
  );
  const products = data.products;
  const nodes: ProductSummary[] = (products?.nodes ?? [])
    .filter((n): n is NonNullable<typeof n> => n !== null)
    .map((n) => ({
      id: n.id,
      name: n.name ?? "",
      slug: n.slug ?? "",
      price: n.price ?? "",
      image: n.image ? { sourceUrl: n.image.sourceUrl ?? "" } : null,
    }));
  return {
    nodes,
    pageInfo: {
      hasNextPage: products?.pageInfo?.hasNextPage ?? false,
      endCursor: products?.pageInfo?.endCursor ?? null,
    },
  };
}

export async function getProductBySlug(slug: string) {
  const data = await wpGraphqlFetch<
    { products: { nodes: Array<ProductSummary | null> | null } },
    { slug: string }
  >(PRODUCT_BY_SLUG_QUERY, { slug });
  return data.products.nodes?.[0] ?? null;
}
