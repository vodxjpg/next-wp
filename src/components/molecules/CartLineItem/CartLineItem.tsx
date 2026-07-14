"use client";
import { Price } from "@/components/atoms";
import { QuantityStepper } from "../QuantityStepper/QuantityStepper";

export function CartLineItem({
  name,
  unitPrice,
  quantity,
  onChangeQuantity,
  min = 1,
}: {
  name: string;
  unitPrice: number;
  quantity: number;
  onChangeQuantity: (n: number) => void;
  min?: number;
}) {
  return (
    <div className="cart-line-item">
      <span className="cart-line-item__name">{name}</span>
      <Price amount={unitPrice} />
      <QuantityStepper value={quantity} onChange={onChangeQuantity} min={min} />
      <Price amount={unitPrice * quantity} />
    </div>
  );
}
