import { describe, it, expect } from "vitest";
import { addLine, removeLine } from "./cart";

describe("cart store helpers", () => {
  it("adds a new line", () => {
    const next = addLine([], { key: "k1", productId: "1", qty: 2 });
    expect(next).toHaveLength(1);
    expect(next[0].qty).toBe(2);
  });
  it("merges qty when key exists", () => {
    const next = addLine([{ key: "k1", productId: "1", qty: 1 }], { key: "k1", productId: "1", qty: 3 });
    expect(next[0].qty).toBe(4);
  });
  it("removes a line", () => {
    const next = removeLine([{ key: "k1", productId: "1", qty: 1 }], "k1");
    expect(next).toHaveLength(0);
  });
});
