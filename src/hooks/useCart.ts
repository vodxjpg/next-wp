"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { wpGraphqlMutate } from "@/lib/wp-graphql-client";
import { addLine, removeLine, updateLine, type CartLine } from "@/store/cart";

interface CartState {
  lines: CartLine[];
}

const ADD_TO_CART = /* GraphQL */ `
  mutation AddToCart($productId: ID!, $quantity: Int!) {
    addToCart(input: { productId: $productId, quantity: $quantity }) {
      cart { total }
    }
  }
`;

const REMOVE_FROM_CART = /* GraphQL */ `
  mutation RemoveFromCart($key: String!) {
    removeItemsFromCart(input: { keys: [$key] }) {
      cart { total }
    }
  }
`;

const UPDATE_CART = /* GraphQL */ `
  mutation UpdateCart($key: String!, $quantity: Int!) {
    updateItemQuantities(input: { items: [{ key: $key, quantity: $quantity }] }) {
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
      const prev = qc.getQueryData<CartState>(["cart"]);
      qc.setQueryData<CartState>(["cart"], (old) => ({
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

export function useRemoveFromCart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { key: string }) =>
      wpGraphqlMutate<
        { removeItemsFromCart: { cart: { total: string } } },
        { key: string }
      >(REMOVE_FROM_CART, { key: vars.key }),
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: ["cart"] });
      const prev = qc.getQueryData<CartState>(["cart"]);
      qc.setQueryData<CartState>(["cart"], (old) => ({
        ...old,
        lines: removeLine(old?.lines ?? [], vars.key),
      }));
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(["cart"], ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
}

export function useUpdateCartQty() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { key: string; qty: number }) =>
      wpGraphqlMutate<
        { updateItemQuantities: { cart: { total: string } } },
        { key: string; quantity: number }
      >(UPDATE_CART, { key: vars.key, quantity: vars.qty }),
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: ["cart"] });
      const prev = qc.getQueryData<CartState>(["cart"]);
      qc.setQueryData<CartState>(["cart"], (old) => ({
        ...old,
        lines: updateLine(old?.lines ?? [], vars.key, vars.qty),
      }));
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(["cart"], ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
}
