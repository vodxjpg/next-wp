"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Badge, Button } from "@/components/atoms";
import { CartDrawer } from "@/components/organisms/CartDrawer/CartDrawer";
import { useCart } from "@/hooks/useCart";
import { useRemoveFromCart, useUpdateCartQty } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import type { ProductCategory } from "@/lib/graphql/types";

export function StoreHeader({ categories }: { categories: ProductCategory[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { data } = useCart();
  const remove = useRemoveFromCart();
  const updateQty = useUpdateCartQty();
  const { isAuthenticated } = useAuth();

  const cartLines = data?.lines ?? [];
  const count = cartLines.reduce((n, l) => n + l.qty, 0);
  const total = cartLines.reduce((s, l) => s + (l.unitPrice ?? 0) * l.qty, 0);
  const drawerLines = cartLines.map((l) => ({
    id: l.key,
    name: l.name ?? "",
    unitPrice: l.unitPrice ?? 0,
    quantity: l.qty,
  }));

  if (pathname === "/" || pathname?.startsWith("/welcome")) {
    return null;
  }

  return (
    <header className="site-header sticky top-0 z-40 border-b bg-background">
      <div className="container mx-auto flex items-center justify-between gap-4 p-4">
        <Link href="/" className="text-lg font-semibold">
          Store
        </Link>

        <nav className="hidden flex-1 items-center gap-3 overflow-x-auto text-sm md:flex">
          <Link href="/" className="hover:text-primary">
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className="whitespace-nowrap hover:text-primary"
            >
              {c.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3 text-sm">
          <Link href={isAuthenticated ? "/account" : "/account"} className="hover:text-primary">
            Account
          </Link>
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            Cart
            {count > 0 && (
              <Badge className="ml-1" aria-live="polite">
                {count}
              </Badge>
            )}
          </Button>
        </div>
      </div>

      <CartDrawer
        open={open}
        onOpenChange={setOpen}
        lines={drawerLines}
        total={total}
        onRemove={(id) => remove.mutate({ key: id })}
        onQuantityChange={(id, qty) => updateQty.mutate({ key: id, qty })}
      />
    </header>
  );
}
