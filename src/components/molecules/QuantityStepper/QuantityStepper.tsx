"use client";
import { Button } from "@/components/atoms";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
}) {
  return (
    <div className="qty">
      <Button
        variant="ghost"
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label="Decrease"
      >
        −
      </Button>
      <span aria-live="polite">{value}</span>
      <Button variant="ghost" onClick={() => onChange(value + 1)} aria-label="Increase">
        +
      </Button>
    </div>
  );
}
