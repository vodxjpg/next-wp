"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { wpGraphqlMutate } from "@/lib/wp-graphql-client";
import { addLine } from "@/store/cart";

const ADD_TO_CART = /* GraphQL */ `
  mutation AddToCart($productId: ID!, $quantity: Int!) {
    addToCart(input: { productId: $productId, quantity: $quantity }) {
      cart { total }
    }
  }
`;

export function useAddToCart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { productId: string; qty: number }) =>
      wpGraphqlMutate<
        { addToCart: { cart: { total: string } } },
        { productId: string; quantity: number }
      >(ADD_TO_CART, { productId: vars.productId, quantity: vars.qty }),
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: ["cart"] });
      const prev = qc.getQueryData(["cart"]);
      qc.setQueryData(["cart"], (old: any) => ({
        ...old,
        lines: addLine(old?.lines ?? [], {
          key: vars.productId,
          productId: vars.productId,
          qty: vars.qty,
        }),
      }));
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(["cart"], ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
}
