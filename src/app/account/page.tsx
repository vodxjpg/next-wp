"use client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Link from "next/link";
import { Button, Price } from "@/components/atoms";
import { Input } from "@/components/ui/input";
import { wpGraphqlMutate } from "@/lib/wp-graphql-client";
import { useAuth } from "@/hooks/useAuth";

interface CustomerOrder {
  id: string;
  orderNumber: string;
  status: string;
  total: string;
  date: string;
}

interface CustomerOrdersResponse {
  customer: {
    orders: {
      nodes: CustomerOrder[];
    };
  } | null;
}

const CUSTOMER_ORDERS = /* GraphQL */ `
  query CustomerOrders {
    customer {
      orders {
        nodes {
          id
          orderNumber
          status
          total
          date
        }
      }
    }
  }
`;

export default function AccountPage() {
  const { user, token, isAuthenticated, isPending, error, login, register, logout } =
    useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const ordersQuery = useQuery({
    queryKey: ["orders"],
    enabled: isAuthenticated,
    retry: false,
    queryFn: async (): Promise<CustomerOrder[]> => {
      try {
        const data = await wpGraphqlMutate<CustomerOrdersResponse, Record<string, never>>(
          CUSTOMER_ORDERS,
          {},
          token ?? undefined,
        );
        return data.customer?.orders.nodes ?? [];
      } catch {
        return [];
      }
    },
  });

  if (!isAuthenticated) {
    return (
      <main className="mx-auto max-w-sm px-4 py-8">
        <h1 className="mb-6 text-2xl font-semibold">
          {mode === "login" ? "Sign in" : "Create account"}
        </h1>
        <form
          className="flex flex-col gap-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (mode === "login") {
              await login(username, password);
            } else {
              await register(username, email, password);
            }
          }}
        >
          <label className="flex flex-col gap-1 text-sm">
            Username
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </label>
          {mode === "register" && (
            <label className="flex flex-col gap-1 text-sm">
              Email
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </label>
          )}
          <label className="flex flex-col gap-1 text-sm">
            Password
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
            />
          </label>
          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" disabled={isPending}>
            {isPending
              ? "Working…"
              : mode === "login"
                ? "Sign in"
                : "Register"}
          </Button>
        </form>
        <button
          type="button"
          className="mt-4 text-sm text-primary hover:underline"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
        >
          {mode === "login"
            ? "Need an account? Register"
            : "Have an account? Sign in"}
        </button>
      </main>
    );
  }

  const orders = ordersQuery.data ?? [];

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Account</h1>
          <p className="text-sm text-muted-foreground">
            {user?.name} ({user?.email})
          </p>
        </div>
        <Button variant="outline" onClick={logout}>
          Sign out
        </Button>
      </div>

      <h2 className="mb-3 text-lg font-medium">Orders</h2>
      {ordersQuery.isLoading ? (
        <p className="text-muted-foreground">Loading orders…</p>
      ) : orders.length === 0 ? (
        <p className="text-muted-foreground">You have no orders yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/account/orders/${order.id}`}
                className="flex items-center justify-between rounded-lg border border-border p-3 hover:bg-accent"
              >
                <div>
                  <p className="font-medium">#{order.orderNumber}</p>
                  <p className="text-sm text-muted-foreground">
                    {order.status} · {order.date}
                  </p>
                </div>
                <Price amount={parseFloat(order.total)} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
