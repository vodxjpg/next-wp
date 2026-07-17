"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { wpGraphqlMutate } from "@/lib/wp-graphql-client";

export interface CheckoutField {
  key: string;
  value: string;
}

export interface CheckoutInput {
  billing?: CheckoutField[];
  shipping?: CheckoutField[];
  paymentMethod?: string;
  customerNote?: string;
}

interface CheckoutResponse {
  checkout: {
    order: {
      id: string;
      status: string;
    } | null;
  };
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

export function useCheckout() {
  const qc = useQueryClient();
  const mutation = useMutation({
    mutationFn: (input: CheckoutInput) =>
      wpGraphqlMutate<CheckoutResponse, { input: CheckoutInput }>(CHECKOUT, {
        input,
      }),
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: ["cart"] });
      const prev = qc.getQueryData<{ lines: unknown[] }>(["cart"]);
      qc.setQueryData<{ lines: unknown[] }>(["cart"], (old) => ({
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
    isSuccess: mutation.isSuccess,
    order: mutation.data?.checkout.order ?? null,
  };
}
