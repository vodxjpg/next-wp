"use client";
import { Button, Badge } from "@/components/atoms";

export function SiteHeader({
  cartCount = 0,
  onCartClick,
}: {
  cartCount?: number;
  onCartClick?: () => void;
}) {
  return (
    <header className="site-header flex items-center justify-between border-b p-4">
      <span className="site-header__brand text-lg font-semibold">Store</span>
      <Button variant="ghost" onClick={onCartClick} aria-label="Open cart">
        Cart
        {cartCount > 0 && (
          <Badge className="ml-1" aria-live="polite">
            {cartCount}
          </Badge>
        )}
      </Button>
    </header>
  );
}
