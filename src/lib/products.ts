import { wpGraphqlFetch } from "@/lib/wp-graphql";
import type {
  Product,
  RootQueryToProductConnectionWhereArgs,
} from "@/types/wp-graphql";
import type {
  ProductConnection,
  ProductSummary,
  ProductDetail,
  ProductCategory,
  ProductVariation,
  ProductImage,
} from "@/lib/graphql/types";

type ProductsResult = {
  products: {
    nodes?: Array<Product | null> | null;
    pageInfo?: {
      hasNextPage?: boolean | null;
      endCursor?: string | null;
    } | null;
  } | null;
};
type ProductsVars = {
  first: number;
  after?: string | null;
  where?: RootQueryToProductConnectionWhereArgs | null;
};
type ProductBySlugResult = {
  products: {
    nodes?: Array<Product | null> | null;
  } | null;
};
type ProductCategoriesResult = {
  productCategories: {
    nodes?: Array<{
      id: string;
      name?: string | null;
      slug?: string | null;
    } | null> | null;
  } | null;
};

const PRODUCTS_QUERY = /* GraphQL */ `
  query Products(
    $first: Int!
    $after: String
    $where: RootQueryToProductConnectionWhereArgs
  ) {
    products(first: $first, after: $after, where: $where) {
      nodes {
        id
        name
        slug
        price
        regularPrice
        salePrice
        onSale
        image {
          sourceUrl
          altText
        }
        productCategories {
          nodes {
            id
            name
            slug
          }
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

const PRODUCT_BY_SLUG_QUERY = /* GraphQL */ `
  query ProductBySlug($slug: String!) {
    products(first: 1, where: { slug: $slug }) {
      nodes {
        id
        name
        slug
        description
        shortDescription
        price
        regularPrice
        salePrice
        onSale
        type
        stockStatus
        stockQuantity
        image {
          sourceUrl
          altText
        }
        galleryImages {
          nodes {
            sourceUrl
            altText
          }
        }
        productCategories {
          nodes {
            id
            name
            slug
          }
        }
        variations {
          nodes {
            id
            name
            price
            attributes {
              nodes {
                name
                value
              }
            }
          }
        }
      }
    }
  }
`;

const PRODUCT_CATEGORIES_QUERY = /* GraphQL */ `
  query ProductCategories {
    productCategories(first: 100) {
      nodes {
        id
        name
        slug
      }
    }
  }
`;

function mapImage(img: { sourceUrl?: string | null; altText?: string | null } | null | undefined): ProductImage | null {
  if (!img?.sourceUrl) return null;
  return { sourceUrl: img.sourceUrl, altText: img.altText ?? undefined };
}

function mapCategories(
  cats:
    | ({ id: string; name?: string | null; slug?: string | null } | null)[]
    | null
    | undefined,
): ProductCategory[] {
  return (cats ?? [])
    .filter((c): c is { id: string; name: string | null; slug: string | null } => Boolean(c))
    .map((c) => ({ id: c.id, name: c.name ?? "", slug: c.slug ?? "" }));
}

type ProductNode = Product;

function mapSummary(n: ProductNode): ProductSummary {
  return {
    id: n.id,
    name: n.name ?? "",
    slug: n.slug ?? "",
    price: n.price ?? "",
    regularPrice: n.regularPrice ?? null,
    salePrice: n.salePrice ?? null,
    onSale: n.onSale ?? false,
    image: mapImage(n.image),
    categories: mapCategories(n.productCategories?.nodes),
  };
}

export interface GetProductsOptions {
  first?: number;
  after?: string;
  category?: string;
  search?: string;
}

export async function getProducts(options: GetProductsOptions = {}): Promise<ProductConnection> {
  const { first = 12, after, category, search } = options;
  const where: ProductsVars["where"] = {};
  if (category) where.category = category;
  if (search) where.search = search;

  const data = await wpGraphqlFetch<ProductsResult, ProductsVars>(PRODUCTS_QUERY, {
    first,
    after,
    where,
  });

  const products = data.products;
  const nodes: ProductSummary[] = (products?.nodes ?? [])
    .filter((n): n is NonNullable<typeof n> => n !== null)
    .map((n) => mapSummary(n));

  return {
    nodes,
    pageInfo: {
      hasNextPage: products?.pageInfo?.hasNextPage ?? false,
      endCursor: products?.pageInfo?.endCursor ?? null,
    },
  };
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const data = await wpGraphqlFetch<ProductBySlugResult, { slug: string }>(
    PRODUCT_BY_SLUG_QUERY,
    { slug },
  );
  const node = data.products?.nodes?.[0];
  if (!node) return null;

  const variations: ProductVariation[] = (node.variations?.nodes ?? [])
    .filter((v): v is NonNullable<typeof v> => v !== null)
    .map((v) => ({
      id: v.id,
      name: v.name ?? "",
      price: v.price ?? "",
      attributes: (v.attributes?.nodes ?? [])
        .filter((a): a is NonNullable<typeof a> => a !== null)
        .map((a) => ({ name: a.name ?? "", value: a.value ?? "" })),
    }));

  const detail: ProductDetail = {
    id: node.id,
    databaseId: node.databaseId ?? null,
    name: node.name ?? "",
    slug: node.slug ?? "",
    description: node.description ?? "",
    shortDescription: node.shortDescription ?? "",
    price: node.price ?? "",
    regularPrice: node.regularPrice ?? null,
    salePrice: node.salePrice ?? null,
    onSale: node.onSale ?? false,
    type: node.type ?? null,
    stockStatus: node.stockStatus ?? null,
    stockQuantity: node.stockQuantity ?? null,
    image: mapImage(node.image),
    galleryImages: (node.galleryImages?.nodes ?? [])
      .filter((g): g is NonNullable<typeof g> => g !== null)
      .map((g) => mapImage(g))
      .filter((g): g is ProductImage => g !== null),
    categories: mapCategories(node.productCategories?.nodes),
    variations,
  };
  return detail;
}

export async function getProductCategories(): Promise<ProductCategory[]> {
  const data = await wpGraphqlFetch<ProductCategoriesResult>(PRODUCT_CATEGORIES_QUERY);
  return (data.productCategories?.nodes ?? [])
    .filter((c): c is NonNullable<typeof c> => c !== null)
    .map((c) => ({ id: c.id, name: c.name ?? "", slug: c.slug ?? "" }));
}
