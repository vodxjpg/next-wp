import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { getProducts, getProductBySlug } from "./products";

afterEach(() => vi.restoreAllMocks());

beforeEach(() => {
  vi.stubEnv("WP_GRAPHQL_ENDPOINT", "http://test/graphql");
});

describe("getProducts", () => {
  it("returns product nodes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        json: async () => ({
          data: { products: { nodes: [{ id: "1", name: "Shoe" }] } },
        }),
      })),
    );
    const res = await getProducts();
    expect(res.nodes).toHaveLength(1);
  });
});

describe("getProductBySlug", () => {
  it("returns a single product by slug", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        json: async () => ({
          data: {
            products: {
              nodes: [{ id: "1", name: "Shoe", slug: "shoe", price: "10" }],
            },
          },
        }),
      })),
    );
    const product = await getProductBySlug("shoe");
    expect(product?.slug).toBe("shoe");
  });
});
