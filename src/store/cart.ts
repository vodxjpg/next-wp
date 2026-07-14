"use client";

export interface CartLine {
  key: string;
  productId: string;
  qty: number;
  name?: string;
  unitPrice?: number;
}

export function addLine(lines: CartLine[], line: CartLine): CartLine[] {
  const existing = lines.find((l) => l.key === line.key);
  if (existing) {
    return lines.map((l) =>
      l.key === line.key ? { ...l, qty: l.qty + line.qty } : l,
    );
  }
  return [...lines, line];
}

export function removeLine(lines: CartLine[], key: string): CartLine[] {
  return lines.filter((l) => l.key !== key);
}

export function updateLine(
  lines: CartLine[],
  key: string,
  qty: number,
): CartLine[] {
  if (qty <= 0) return removeLine(lines, key);
  return lines.map((l) => (l.key === key ? { ...l, qty } : l));
}
