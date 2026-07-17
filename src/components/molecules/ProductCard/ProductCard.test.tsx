import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProductCard } from "./ProductCard";
import type { ProductSummary } from "@/lib/graphql/types";

const product: ProductSummary = {
  id: "1",
  name: "Test Shoe",
  slug: "test-shoe",
  price: "49.99",
  regularPrice: null,
  salePrice: null,
  onSale: false,
  image: null,
  categories: [],
};

describe("ProductCard", () => {
  it("renders name and price", () => {
    render(<ProductCard product={product} />);
    expect(screen.getByText("Test Shoe")).toBeDefined();
    expect(screen.getByText(/\$49\.99/)).toBeDefined();
  });
});
