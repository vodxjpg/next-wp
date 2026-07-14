export interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  price: string;
  image: { sourceUrl: string } | null;
}
