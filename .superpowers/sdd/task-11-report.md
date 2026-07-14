# Task 11 Report: Cart page + checkout (WooGraphQL mutations)

## Status: DONE

## What I implemented

1. **`src/store/cart.ts`** — Extended `CartLine` with optional display fields
   `name?: string` and `unitPrice?: number` so the cart line shape carries
   everything the page needs to render without `any`. Existing helpers
   (`addLine`/`removeLine`/`updateLine`) unaffected.

2. **`src/hooks/useCart.ts`** — Added `useCart()`, a TanStack Query `useQuery`
   against query key `["cart"]` (consistent with the optimistic mutations from
   Tasks 8/10). Defined a `GET_CART` gql string; `queryFn` attempts
   `wpGraphqlMutate` and **safely degrades to `{ lines: [] }` on any error**
   (try/catch), since there is no backend/cart resolver yet. Typed with
   `GetCartResponse`/`CartLine`; no `any`. `placeholderData: EMPTY_CART` keeps
   the page renderable before the first run.

3. **`src/hooks/useCheckout.ts`** (new, "use client") — `useCheckout()` exports
   a TanStack Query `useMutation` calling a WooGraphQL `checkout` mutation via
   `wpGraphqlMutate`. Defines a `CHECKOUT` gql string (variable: `$input:
   CheckoutInput!`) and typed `CheckoutInput`/`CheckoutResponse`. Returns
   `{ mutate, isPending, isError }`. Mutation shape is a stub (no backend), but
   fully wired and type-safe.

4. **`src/app/cart/page.tsx`** (new, "use client") — Renders heading, list of
   cart lines via `CartLineItem` (each wired to `useUpdateCartQty` for qty
   change and `useRemoveFromCart` for a Remove button), a totals row summing
   `unitPrice * qty` via `Price`, an empty-cart state, and a Checkout `Button`
   wired to `useCheckout().mutate`. Reflects pending (button label
   "Processing…" + disabled) and error states. Marked `force-dynamic`.

## Build result
`pnpm build` — PASS. Compiled + type-checked successfully.
Route `/cart` prerenders as a static shell (`○`); cart data is fetched
client-side, so no build-time network call occurs.

## Files changed
- `src/store/cart.ts` (extended `CartLine`)
- `src/hooks/useCart.ts` (+`useCart`, `GET_CART`, `GetCart*` types)
- `src/hooks/useCheckout.ts` (new)
- `src/app/cart/page.tsx` (new)

Commit: `33cfd70` — "feat: cart page + checkout mutation"

## Self-review findings
- No `any` anywhere in new/changed code (grep confirmed 0 matches).
- `eslint src` reports 0 errors; only 2 pre-existing warnings in unrelated
  files (`page.tsx`, `product/[slug]/page.tsx`), not introduced here.
- `useCart` shares query key `["cart"]` with the optimistic mutations, so the
  `onMutate`/`onSettled` cache writes stay consistent with the read.
- Type-check passes; `wpGraphqlMutate` correctly uses 2 type args
  (`TData`, `TVariables`).

## Concerns
- **No backend / no `cart` resolver**: `useCart`'s `queryFn` always lands in
  the catch path and returns an empty cart, so the page currently only ever
  shows lines produced optimistically by `useAddToCart`. Once a real WooGraphQL
  `cart` query exists, the `GET_CART` mapping in `useCart` will need to match
  the actual schema field names (it currently mirrors the WooGraphQL
  `cart.contents.nodes` convention).
- **Display fields are unknown server-side**: optimistic `addLine` calls do not
  supply `name`/`unitPrice`, so until a backend fills them the page falls back
  to `productId` as the name and `0` for price (totals show $0.00). This is the
  expected graceful-degradation behavior given there is no backend yet.
- `unitPrice` derivation (`parseFloat(total)/qty`) is a placeholder mapping that
  assumes `total` is a monetary string for the line; revisit when schema is real.


---

## Fix Report — checkout optimistic skeleton + preserve optimistic cart lines

**Commit:** 163113d4a5fe3b4a9dc0d4915d0d5d5cef1f3982 — fix: checkout optimistic skeleton + preserve optimistic cart lines

### Changes
1. `src/hooks/useCheckout.ts`: Added `useQueryClient` and the optimistic skeleton (onMutate cancels ["cart"], snapshots prev, optimistically clears cart lines; onError rolls back to prev; onSettled invalidates). No `any`.
2. `src/hooks/useCart.ts`:
   - Add/remove/update mutations now invalidate ["cart"] on `onSuccess` instead of `onSettled`, so a failing (no-backend) mutation no longer triggers a refetch that blanks the cache.
   - `useCart` read query: added `retry: false`, and the catch now returns the cached optimistic data (`qc.getQueryData(["cart"])`) instead of hard-coding `EMPTY_CART`, so optimistic lines survive a backend error instead of being overwritten with empty. `placeholderData: EMPTY_CART` still provides the empty display fallback when nothing is cached. No `any`.

### Build
Command: `pnpm build` (Next.js 16.2.10, Turbopack)
Result: ✓ Compiled successfully; TypeScript finished; static/dynamic pages generated. No errors (only a non-blocking multiple-lockfile warning).
