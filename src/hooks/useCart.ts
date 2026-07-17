"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { wpGraphqlMutate } from "@/lib/wp-graphql-client";
import { addLine, removeLine, updateLine, type CartLine } from "@/store/cart";

interface CartState {
  lines: CartLine[];
}

const EMPTY_CART: CartState = { lines: [] };

const GET_CART = /* GraphQL */ `
  query GetCart {
    cart {
      contents {
        nodes {
          key
          quantity
          product {
            node {
              id
              name
            }
          }
          total
        }
      }
    }
  }
`;

interface GetCartProduct {
  node: { id: string; name?: string };
}

interface GetCartNode {
  key: string;
  quantity: number;
  product: GetCartProduct;
  total: string;
}

interface GetCartResponse {
  cart: { contents: { nodes: GetCartNode[] } } | null;
}

const ADD_TO_CART = /* GraphQL */ `
  mutation AddToCart($productId: ID!, $quantity: Int!, $variationId: ID) {
    addToCart(input: { productId: $productId, quantity: $quantity, variationId: $variationId }) {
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
    mutationFn: (vars: { productId: string; qty: number; variationId?: string }) =>
      wpGraphqlMutate<
        { addToCart: { cart: { total: string } } },
        { productId: string; quantity: number; variationId?: string }
      >(ADD_TO_CART, {
        productId: vars.productId,
        quantity: vars.qty,
        variationId: vars.variationId,
      }),
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: ["cart"] });
      const prev = qc.getQueryData<CartState>(["cart"]);
      qc.setQueryData<CartState>(["cart"], (old) => ({
        ...old,
        lines: addLine(old?.lines ?? [], {
          key: vars.variationId ?? vars.productId,
          productId: vars.productId,
          qty: vars.qty,
        }),
      }));
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(["cart"], ctx.prev);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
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
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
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
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
}

export function useCart() {
  const qc = useQueryClient();
  return useQuery<CartState>({
    queryKey: ["cart"],
    placeholderData: EMPTY_CART,
    retry: false,
    queryFn: async (): Promise<CartState> => {
      try {
        const data = await wpGraphqlMutate<GetCartResponse, Record<string, never>>(
          GET_CART,
        );
        const nodes = data.cart?.contents.nodes ?? [];
        const lines: CartLine[] = nodes.map((node) => ({
          key: node.key,
          productId: node.product.node.id,
          qty: node.quantity,
          name: node.product.node.name ?? node.product.node.id,
          unitPrice: Number.parseFloat(node.total) / node.quantity || 0,
        }));
        return { lines };
      } catch {
        const cached = qc.getQueryData<CartState>(["cart"]);
        return cached ?? EMPTY_CART;
      }
    },
  });
}
