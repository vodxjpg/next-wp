"use client";
import { useMutation } from "@tanstack/react-query";
import { wpGraphqlMutate } from "@/lib/wp-graphql-client";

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
  const mutation = useMutation({
    mutationFn: (input: CheckoutInput) =>
      wpGraphqlMutate<CheckoutResponse, { input: CheckoutInput }>(CHECKOUT, {
        input,
      }),
  });
  return {
    mutate: mutation.mutate,
    isPending: mutation.isPending,
    isError: mutation.isError,
  };
}
