import { wpGraphqlFetch } from "@/lib/wp-graphql";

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

export type Product = {
  id: string;
  name: string;
  slug: string;
  price: string;
  image: { sourceUrl: string } | null;
};

export async function getProducts(first = 12, after?: string) {
  const data = await wpGraphqlFetch<{
    products: {
      nodes: Array<Product>;
      pageInfo: { hasNextPage: boolean; endCursor: string | null };
    };
  }, { first: number; after?: string }>(PRODUCTS_QUERY, { first, after });
  return data.products;
}

export async function getProductBySlug(slug: string) {
  const data = await wpGraphqlFetch<{
    products: { nodes: Array<Product | null> | null };
  }, { slug: string }>(PRODUCT_BY_SLUG_QUERY, { slug });
  return data.products.nodes?.[0] ?? null;
}
