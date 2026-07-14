"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { wpGraphqlMutate } from "@/lib/wp-graphql-client";

interface CheckoutCartSnapshot {
  lines: { key: string; productId: string; qty: number }[];
}

const CHECKOUT = /* GraphQL */ `
  mutation Checkout($input: CheckoutInput!) {
    checkout(input: $input) {
      order {
        id
        status
      }
    }
  }
`;

export interface CheckoutInput {
  billing?: Record<string, string>;
  shipping?: Record<string, string>;
  paymentMethod?: string;
}

interface CheckoutResponse {
  checkout: {
    order: {
      id: string;
      status: string;
    };
  };
}

export function useCheckout() {
  const qc = useQueryClient();
  const mutation = useMutation({
    mutationFn: (input: CheckoutInput) =>
      wpGraphqlMutate<CheckoutResponse, { input: CheckoutInput }>(CHECKOUT, {
        input,
      }),
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: ["cart"] });
      const prev = qc.getQueryData<CheckoutCartSnapshot>(["cart"]);
      qc.setQueryData<CheckoutCartSnapshot>(["cart"], (old) => ({
        ...old,
        lines: [],
      }));
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(["cart"], ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
  return {
    mutate: mutation.mutate,
    isPending: mutation.isPending,
    isError: mutation.isError,
  };
}
