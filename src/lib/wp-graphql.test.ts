import { describe, it, expect, vi, afterEach } from "vitest";
import { wpGraphqlFetch } from "./wp-graphql";

afterEach(() => vi.restoreAllMocks());

describe("wpGraphqlFetch", () => {
  it("returns data on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        json: async () => ({ data: { products: { nodes: [] } } }),
      })),
    );
    const data = await wpGraphqlFetch<{ products: { nodes: unknown[] } }>("query { products { nodes } }");
    expect(data.products.nodes).toEqual([]);
  });

  it("throws on GraphQL errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        json: async () => ({ errors: [{ message: "boom" }] }),
      })),
    );
    await expect(wpGraphqlFetch("query { x }")).rejects.toThrow("boom");
  });
});
