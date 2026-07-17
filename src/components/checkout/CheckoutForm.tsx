"use client";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/atoms";
import { Input } from "@/components/ui/input";
import { useCheckout, type CheckoutField } from "@/hooks/useCheckout";

const BILLING_FIELDS: { name: string; label: string; required?: boolean }[] = [
  { name: "firstName", label: "First name", required: true },
  { name: "lastName", label: "Last name", required: true },
  { name: "address1", label: "Address", required: true },
  { name: "city", label: "City", required: true },
  { name: "state", label: "State / Region", required: true },
  { name: "postcode", label: "Postcode", required: true },
  { name: "country", label: "Country", required: true },
  { name: "email", label: "Email", required: true },
  { name: "phone", label: "Phone" },
];

const PAYMENT_METHODS = [
  { value: "bacs", label: "Direct bank transfer" },
  { value: "cod", label: "Cash on delivery" },
  { value: "stripe", label: "Credit card (Stripe)" },
];

export function CheckoutForm() {
  const checkout = useCheckout();
  const [form, setForm] = useState<Record<string, string>>({
    country: "US",
    paymentMethod: "bacs",
  });

  function setValue(name: string, value: string) {
    setForm((f) => ({ ...f, [name]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const billing: CheckoutField[] = BILLING_FIELDS.map((field) => ({
      key: field.name,
      value: form[field.name] ?? "",
    }));
    checkout.mutate({
      billing,
      paymentMethod: form.paymentMethod,
    });
  }

  if (checkout.isSuccess && checkout.order) {
    return (
      <div className="rounded-lg border border-border p-4">
        <p className="font-medium">Order placed!</p>
        <p className="text-sm text-muted-foreground">
          Order #{checkout.order.id} — {checkout.order.status}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <h2 className="text-lg font-medium">Billing details</h2>
      {BILLING_FIELDS.map((field) => (
        <label key={field.name} className="flex flex-col gap-1 text-sm">
          {field.label}
          {field.required ? " *" : ""}
          <Input
            value={form[field.name] ?? ""}
            required={field.required}
            onChange={(e) => setValue(field.name, e.target.value)}
          />
        </label>
      ))}

      <label className="flex flex-col gap-1 text-sm">
        Payment method *
        <select
          className="border-border bg-background rounded-md border p-2 text-sm"
          value={form.paymentMethod}
          required
          onChange={(e) => setValue("paymentMethod", e.target.value)}
        >
          {PAYMENT_METHODS.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </label>

      <Button type="submit" disabled={checkout.isPending}>
        {checkout.isPending ? "Placing order…" : "Place order"}
      </Button>
      {checkout.isError && (
        <p className="text-sm text-destructive">
          Checkout failed. Please try again.
        </p>
      )}
    </form>
  );
}
