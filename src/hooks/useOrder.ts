"use client";
import { useQuery } from "@tanstack/react-query";
import { wpGraphqlMutate } from "@/lib/wp-graphql-client";
import { useAuth } from "@/hooks/useAuth";

export interface OrderLineItem {
  productName: string;
  quantity: number;
  total: string;
}

export interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  total: string;
  date: string;
  lineItems: OrderLineItem[];
}

interface OrderResponse {
  order: OrderDetail | null;
}

const ORDER = /* GraphQL */ `
  query Order($id: ID!) {
    order(id: $id) {
      id
      orderNumber
      status
      total
      date
      lineItems {
        nodes {
          productName
          quantity
          total
        }
      }
    }
  }
`;

export function useOrder(id: string) {
  const { token, isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ["order", id],
    enabled: isAuthenticated,
    retry: false,
    queryFn: async (): Promise<OrderDetail | null> => {
      try {
        const data = await wpGraphqlMutate<OrderResponse, { id: string }>(
          ORDER,
          { id },
          token ?? undefined,
        );
        return data.order;
      } catch {
        return null;
      }
    },
  });
}
