"use client";
import Link from "next/link";
import { use } from "react";
import { Price } from "@/components/atoms";
import { useOrder } from "@/hooks/useOrder";

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: order, isLoading } = useOrder(id);

  if (isLoading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-muted-foreground">Loading order…</p>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-muted-foreground">Order not found.</p>
        <Link href="/account" className="text-sm text-primary hover:underline">
          Back to account
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/account"
        className="mb-4 inline-block text-sm text-primary hover:underline"
      >
        ← Back to account
      </Link>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Order #{order.orderNumber}</h1>
        <span className="text-sm text-muted-foreground">{order.status}</span>
      </div>

      <ul className="flex flex-col gap-3">
        {order.lineItems.map((item, i) => (
          <li
            key={i}
            className="flex items-center justify-between rounded-lg border border-border p-3"
          >
            <div>
              <p className="font-medium">{item.productName}</p>
              <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
            </div>
            <Price amount={parseFloat(item.total)} />
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-between border-t pt-4">
        <span className="font-medium">Total</span>
        <Price amount={parseFloat(order.total)} />
      </div>
    </main>
  );
}
