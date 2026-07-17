"use client";
import Link from "next/link";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button, Price } from "@/components/atoms";
import { CartLineItem } from "@/components/molecules";

export interface CartLineView {
  id: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export function CartDrawer({
  open,
  onOpenChange,
  lines,
  total,
  onRemove,
  onQuantityChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lines: CartLineView[];
  total: number;
  onRemove?: (id: string) => void;
  onQuantityChange?: (id: string, quantity: number) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Cart</SheetTitle>
        </SheetHeader>

        <div className="cart-drawer__lines flex-1 overflow-y-auto px-4">
          {lines.length === 0 ? (
            <p className="text-muted-foreground">Your cart is empty.</p>
          ) : (
            lines.map((line) => (
              <div key={line.id} className="cart-drawer__line">
                <CartLineItem
                  name={line.name}
                  unitPrice={line.unitPrice}
                  quantity={line.quantity}
                  onChangeQuantity={(n) => onQuantityChange?.(line.id, n)}
                />
                {onRemove && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemove(line.id)}
                  >
                    Remove
                  </Button>
                )}
              </div>
            ))
          )}
        </div>

        <SheetFooter>
          <div className="flex items-center justify-between">
            <span>Total</span>
            <Price amount={total} />
          </div>
          <Button render={<Link href="/cart" onClick={() => onOpenChange(false)} />} disabled={lines.length === 0}>
            Checkout
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
