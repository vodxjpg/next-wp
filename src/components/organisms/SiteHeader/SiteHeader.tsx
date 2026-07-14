"use client";
import Link from "next/link";
import { Badge } from "@/components/atoms";

export function SiteHeader({ cartCount = 0 }: { cartCount?: number }) {
  return (
    <header className="site-header flex items-center justify-between border-b p-4">
      <span className="site-header__brand text-lg font-semibold">Store</span>
      <Link
        href="/cart"
        aria-label="Open cart"
        className="hover:text-primary focus-visible:outline-ring inline-flex items-center text-sm font-medium"
      >
        Cart
        {cartCount > 0 && (
          <Badge className="ml-1" aria-live="polite">
            {cartCount}
          </Badge>
        )}
      </Link>
    </header>
  );
}
