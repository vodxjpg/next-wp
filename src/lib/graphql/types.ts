export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
}

export interface ProductImage {
  sourceUrl: string;
  altText?: string;
}

export interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  price: string;
  regularPrice: string | null;
  salePrice: string | null;
  onSale: boolean;
  image: ProductImage | null;
  categories: ProductCategory[];
}

export interface ProductVariation {
  id: string;
  name: string;
  price: string;
  attributes: { name: string; value: string }[];
}

export interface ProductDetail {
  id: string;
  databaseId: number | null;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: string;
  regularPrice: string | null;
  salePrice: string | null;
  onSale: boolean;
  type: "SIMPLE" | "VARIABLE" | "GROUPED" | "EXTERNAL" | "VARIATION" | null;
  stockStatus: "IN_STOCK" | "OUT_OF_STOCK" | "ON_BACKORDER" | null;
  stockQuantity: number | null;
  image: ProductImage | null;
  galleryImages: ProductImage[];
  categories: ProductCategory[];
  variations: ProductVariation[];
}

export interface ProductConnection {
  nodes: ProductSummary[];
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
}
