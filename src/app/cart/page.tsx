"use client";
import { Button, Price } from "@/components/atoms";
import { CartLineItem } from "@/components/molecules";
import { useCart } from "@/hooks/useCart";
import { useRemoveFromCart, useUpdateCartQty } from "@/hooks/useCart";
import { useCheckout } from "@/hooks/useCheckout";

export const dynamic = "force-dynamic";

export default function CartPage() {
  const { data } = useCart();
  const lines = data?.lines ?? [];
  const updateQty = useUpdateCartQty();
  const remove = useRemoveFromCart();
  const checkout = useCheckout();

  const total = lines.reduce(
    (sum, line) => sum + (line.unitPrice ?? 0) * line.qty,
    0,
  );

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Cart</h1>

      {lines.length === 0 ? (
        <p className="text-muted-foreground">Your cart is empty.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {lines.map((line) => (
            <li
              key={line.key}
              className="flex items-center justify-between gap-3"
            >
              <CartLineItem
                name={line.name ?? line.productId}
                unitPrice={line.unitPrice ?? 0}
                quantity={line.qty}
                onChangeQuantity={(n) =>
                  updateQty.mutate({ key: line.key, qty: n })
                }
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => remove.mutate({ key: line.key })}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8 flex items-center justify-between border-t pt-4">
        <span className="font-medium">Total</span>
        <Price amount={total} />
      </div>

      <div className="mt-6 flex flex-col items-end gap-2">
        <Button
          onClick={() => checkout.mutate({})}
          disabled={lines.length === 0 || checkout.isPending}
        >
          {checkout.isPending ? "Processing…" : "Checkout"}
        </Button>
        {checkout.isError && (
          <p className="text-sm text-destructive">
            Checkout failed. Please try again.
          </p>
        )}
      </div>
    </main>
  );
}
