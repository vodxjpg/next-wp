"use client";

import { Button } from "@/components/atoms";
import { useAddToCart } from "@/hooks/useCart";

type Props = {
  productId: string;
};

export function AddToCart({ productId }: Props) {
  const { mutate, isPending, isError } = useAddToCart();

  return (
    <div>
      <Button
        type="button"
        disabled={isPending}
        onClick={() => mutate({ productId, qty: 1 })}
      >
        {isPending ? "Adding…" : "Add to cart"}
      </Button>
      {isError ? (
        <p className="mt-2 text-sm text-destructive">
          Could not add to cart. Please try again.
        </p>
      ) : null}
    </div>
  );
}
