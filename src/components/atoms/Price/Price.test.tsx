import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Price } from "./Price";

describe("Price", () => {
  it("formats USD by default", () => {
    render(<Price amount={49.99} />);
    expect(screen.getByText("$49.99")).toBeDefined();
  });
  it("formats other currencies", () => {
    render(<Price amount={10} currency="EUR" />);
    expect(screen.getByText(/€10/)).toBeDefined();
  });
});
