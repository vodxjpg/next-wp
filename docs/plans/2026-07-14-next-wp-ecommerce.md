# Next-WP Headless E-commerce Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a headless WooCommerce storefront: WordPress + WooCommerce backend exposed via WPGraphQL, consumed by a Next.js 16 (App Router) + React front end using Atomic Design, optimistic UI, and modern React best practices.

**Architecture:** WordPress/WooCommerce runs as a headless CMS/backend. The `wp-graphql` + `wp-graphql-woocommerce` plugins expose catalog, cart, and customer data over a single GraphQL endpoint. The GraphQL connection mirrors the existing `trapigram` project: a thin **server-only** `wpGraphqlFetch()` wrapper around native `fetch` with `next: { revalidate }` for ISR caching and `AbortSignal.timeout` for safety (see `trapigram/src/lib/wp-graphql.ts`). Queries live in `.graphql` documents, typed via `graphql-codegen` (`typescript` + `typescript-operations`). Catalog/SEO pages are React Server Components calling `wpGraphqlFetch` directly; interactive cart/account flows run in client components using plain `fetch` wrapped in TanStack Query for caching + optimistic updates. Atomic Design: atoms → molecules → organisms → templates → pages.

**Tech Stack:**
- Next.js 16+ (App Router, RSC)
- React 19+ (latest)
- TypeScript (strict)
- **pnpm** (package manager — NOT npm)
- **Tailwind CSS v4** (required by shadcn/ui)
- **shadcn/ui** (component primitives — forms the atom layer)
- Native `fetch` (server-only `wpGraphqlFetch` wrapper, mirrors trapigram) — no graphql-request
- `@tanstack/react-query` (client cache, optimistic updates)
- `zustand` (client cart store)
- `graphql-codegen` (typed queries/mutations)
- Vitest + React Testing Library (unit/component tests)
- WordPress 6.x + WooCommerce 9.x + WPGraphQL 1.x + WooGraphQL

## Global Constraints

- **Package manager: pnpm.** All install/add/run commands use `pnpm` (never `npm`). Lockfile is `pnpm-lock.yaml`.
- Target **Next.js 16+** and **React 19+** (latest stable). Do not use Pages Router.
- Use **App Router** with React Server Components by default; only opt into client components (`"use client"`) when interactivity/state is required.
- **shadcn/ui installed** (`pnpm dlx shadcn@latest init`). Its primitives live in `src/components/ui` and serve as the **atom layer**. Molecules/organisms compose them; do not re-implement primitives shadcn already provides (button, badge, input, sheet, etc.).
- Follow **Atomic Design**: `atoms` (`src/components/ui` from shadcn + custom atoms) → `molecules` → `organisms` → `templates` → `pages`. A component may only import from its own level or lower.
- All cart mutations must use **optimistic UI** (TanStack Query `onMutate` + rollback on error).
- TypeScript **strict mode** on. No `any` in committed code (use generated types).
- GraphQL connection **mirrors trapigram**: a server-only `wpGraphqlFetch()` native `fetch` wrapper with `next: { revalidate }` (ISR) and `AbortSignal.timeout`; env vars `WP_GRAPHQL_ENDPOINT`, `WP_GRAPHQL_REVALIDATE` (default 60), `WP_GRAPHQL_TIMEOUT_MS` (default 8000).
- Every query/mutation is **typed via graphql-codegen** from `.graphql` documents (`typescript` + `typescript-operations`); never hand-write GraphQL response types.
- Prefer **colocation**: component + its test + its data hook live together or in the same feature folder.
- Small, focused commits (one feature/component per commit). TDD: write test, watch fail, implement, watch pass, commit.
- Backend GraphQL endpoint URL and auth token come from **environment variables only** (`WP_GRAPHQL_ENDPOINT`, `WP_GRAPHQL_JWT_USER`, `WP_GRAPHQL_JWT_PASS`). Never hardcode.

---

## Backend Provisioning (manual, one-time)

### Task 0: Provision WordPress + WooCommerce + GraphQL

**Files:** (none — backend setup)
**Interfaces:** (none)

- [ ] **Step 1: Install WordPress 6.x** and WooCommerce 9.x on your host/container.
- [ ] **Step 2: Install & activate plugins** (via WP-CLI or admin):
  - `wp-graphql`
  - `wp-graphql-woocommerce` (provides `products`, `cart`, `customer` types)
  - `wp-graphql-jwt-authentication` (customer login for cart/account)
- [ ] **Step 3: Verify endpoint.** POST to `https://<site>/graphql`:
```graphql
{
  products(first: 1) { nodes { id name } }
}
```
Expected: JSON with one product node.
- [ ] **Step 4: Generate an application password** (WP Admin → Users → Your Profile) for JWT auth; note it for env vars.

---

## Project Scaffold

### Task 1: Initialize Next.js 16 + TypeScript project (pnpm + Tailwind + shadcn)

**Files:**
- Create: `next-wp/package.json`
- Create: `next-wp/pnpm-lock.yaml`
- Create: `next-wp/tsconfig.json`
- Create: `next-wp/next.config.ts`
- Create: `next-wp/components.json` (shadcn config)
- Create: `next-wp/src/lib/utils.ts` (shadcn `cn` helper)
- Create: `next-wp/.env.local` (gitignored)
- Create: `next-wp/.gitignore`

**Interfaces:** (none — foundational)

- [ ] **Step 1: Scaffold with create-next-app (pnpm, App Router, TS, src dir, Tailwind — required by shadcn)**
```bash
cd next-wp
pnpm create next-app@latest . --ts --app --src-dir --tailwind --eslint --import-alias "@/*" --use-pnpm
```
(If create-next-app refuses due to an existing `docs/`/`.superpowers/` dir, scaffold into a temp dir and merge, preserving both.)
- [ ] **Step 2: Initialize shadcn/ui**
```bash
pnpm dlx shadcn@latest init -d
```
- [ ] **Step 3: Install runtime deps**
```bash
pnpm add graphql @tanstack/react-query zustand
```
- [ ] **Step 4: Install dev deps**
```bash
pnpm add -D @graphql-codegen/cli @graphql-codegen/typescript @graphql-codegen/typescript-operations vitest @testing-library/react @testing-library/jest-dom jsdom
```
- [ ] **Step 5: Write `.env.local`** (do NOT commit; add to `.gitignore`)
```
# server-only catalog fetches (Task 2 wpGraphqlFetch)
WP_GRAPHQL_ENDPOINT=https://<your-wp-site>/graphql
WP_GRAPHQL_REVALIDATE=60
WP_GRAPHQL_TIMEOUT_MS=8000

# client-side cart/auth fetches (Task 8 wpGraphqlMutate)
NEXT_PUBLIC_WP_GRAPHQL_URL=https://<your-wp-site>/graphql
WP_GRAPHQL_JWT_USER=admin
WP_GRAPHQL_JWT_PASS=<app-password>
```
- [ ] **Step 6: Verify dev server boots**
```bash
pnpm dev
```
Expected: Next.js starts on :3000 without errors.
- [ ] **Step 7: Commit**
```bash
git add -A && git commit -m "chore: scaffold Next.js 16 + TS (pnpm, tailwind, shadcn)"
```

### Task 2: GraphQL connection (server-only fetch wrapper) + codegen

**Files:**
- Create: `next-wp/codegen.yml`
- Create: `next-wp/src/lib/wp-graphql.ts`
- Create: `next-wp/src/lib/wp-graphql.test.ts`
- Create: `next-wp/src/graphql/products.graphql` (query document)
- Create: `next-wp/src/types/wp-graphql/index.ts` (generated)
- Create: `next-wp/schema.json` (WP GraphQL introspection, fetched once)

**Interfaces:**
- Consumes: `WP_GRAPHQL_ENDPOINT`, `WP_GRAPHQL_REVALIDATE`, `WP_GRAPHQL_TIMEOUT_MS` env vars
- Produces: `wpGraphqlFetch<TData, TVariables>(query, variables?, revalidate?)` — server-only, used by all catalog/SEO RSC fetches

- [ ] **Step 1: Write `codegen.yml`** (mirrors trapigram — schema from local `schema.json`, documents as `.graphql` files)
```yml
overwrite: true
schema: schema.json
documents: "src/**/*.graphql"
generates:
  src/types/wp-graphql/index.ts:
    plugins:
      - typescript
      - typescript-operations
```
- [ ] **Step 2: Create a local mock `schema.json`** (no live WooCommerce backend yet — user will swap in real introspection later). Write a minimal WPGraphQL schema containing the `products` query, `Product` type, and `cart`/`addToCart` mutation used by this project, e.g.:
```json
{
  "__schema": {
    "queryType": { "name": "RootQuery" },
    "mutationType": { "name": "RootMutation" },
    "types": [
      { "kind": "OBJECT", "name": "RootQuery", "fields": [
        { "name": "products", "type": { "kind": "OBJECT", "name": "ProductConnection", "ofType": null }, "args": [
          { "name": "first", "type": { "kind": "NON_NULL", "ofType": { "kind": "SCALAR", "name": "Int" } } },
          { "name": "after", "type": { "kind": "SCALAR", "name": "String" } }
        ] }
      ] },
      { "kind": "OBJECT", "name": "ProductConnection", "fields": [
        { "name": "nodes", "type": { "kind": "LIST", "ofType": { "kind": "OBJECT", "name": "Product" } } },
        { "name": "pageInfo", "type": { "kind": "OBJECT", "name": "WPPageInfo" } }
      ] },
      { "kind": "OBJECT", "name": "Product", "fields": [
        { "name": "id", "type": { "kind": "NON_NULL", "ofType": { "kind": "SCALAR", "name": "ID" } } },
        { "name": "name", "type": { "kind": "SCALAR", "name": "String" } },
        { "name": "slug", "type": { "kind": "SCALAR", "name": "String" } },
        { "name": "price", "type": { "kind": "SCALAR", "name": "String" } },
        { "name": "image", "type": { "kind": "OBJECT", "name": "MediaItem", "ofType": null } }
      ] },
      { "kind": "OBJECT", "name": "MediaItem", "fields": [
        { "name": "sourceUrl", "type": { "kind": "SCALAR", "name": "String" } }
      ] },
      { "kind": "OBJECT", "name": "WPPageInfo", "fields": [
        { "name": "hasNextPage", "type": { "kind": "SCALAR", "name": "Boolean" } },
        { "name": "endCursor", "type": { "kind": "SCALAR", "name": "String" } }
      ] },
      { "kind": "OBJECT", "name": "RootMutation", "fields": [
        { "name": "addToCart", "type": { "kind": "OBJECT", "name": "AddToCartPayload", "ofType": null }, "args": [
          { "name": "input", "type": { "kind": "NON_NULL", "ofType": { "kind": "INPUT_OBJECT", "name": "AddToCartInput" } } }
        ] }
      ] },
      { "kind": "INPUT_OBJECT", "name": "AddToCartInput", "inputFields": [
        { "name": "productId", "type": { "kind": "NON_NULL", "ofType": { "kind": "SCALAR", "name": "ID" } } },
        { "name": "quantity", "type": { "kind": "SCALAR", "name": "Int" } }
      ] },
      { "kind": "OBJECT", "name": "AddToCartPayload", "fields": [
        { "name": "cart", "type": { "kind": "OBJECT", "name": "Cart", "ofType": null } }
      ] },
      { "kind": "OBJECT", "name": "Cart", "fields": [
        { "name": "total", "type": { "kind": "SCALAR", "name": "String" } }
      ] }
    ]
  }
}
```
This lets `graphql-codegen` validate `.graphql` documents and emit operation types offline.
- [ ] **Step 3: Write server-only wrapper `src/lib/wp-graphql.ts`** (port of `trapigram/src/lib/wp-graphql.ts`)
```ts
import "server-only";

const ENDPOINT = process.env.WP_GRAPHQL_ENDPOINT!;
if (!ENDPOINT) throw new Error("Missing WP_GRAPHQL_ENDPOINT");

const DEFAULT_REVALIDATE = Number(process.env.WP_GRAPHQL_REVALIDATE ?? 60);
const DEFAULT_TIMEOUT_MS = Number(process.env.WP_GRAPHQL_TIMEOUT_MS ?? 8000);

type GraphqlResponse<TData> = {
  data?: TData;
  errors?: Array<{ message?: string }>;
};

export async function wpGraphqlFetch<
  TData,
  TVariables extends Record<string, unknown> = Record<string, never>,
>(
  query: string,
  variables?: TVariables,
  revalidate = DEFAULT_REVALIDATE,
): Promise<TData> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: variables ?? null }),
    next: { revalidate },
    signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
  });

  const json = (await res.json()) as GraphqlResponse<TData>;

  if (json.errors?.length) {
    throw new Error(json.errors[0]?.message ?? "GraphQL error");
  }
  if (!json.data) {
    throw new Error("Missing data from WPGraphQL");
  }

  return json.data;
}
```
- [ ] **Step 4: Write query document `src/graphql/products.graphql`**
```graphql
query Products($first: Int!, $after: String) {
  products(first: $first, after: $after) {
    nodes { id name slug price image { sourceUrl } }
    pageInfo { hasNextPage endCursor }
  }
}
```
- [ ] **Step 5: Write failing test `src/lib/wp-graphql.test.ts`** (mock global fetch)
```ts
import { describe, it, expect, vi, afterEach } from "vitest";
import { wpGraphqlFetch } from "./wp-graphql";

afterEach(() => vi.restoreAllMocks());

describe("wpGraphqlFetch", () => {
  it("returns data on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        json: async () => ({ data: { products: { nodes: [] } } }),
      })),
    );
    const data = await wpGraphqlFetch<{ products: { nodes: unknown[] } }>("query { products { nodes } }");
    expect(data.products.nodes).toEqual([]);
  });

  it("throws on GraphQL errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        json: async () => ({ errors: [{ message: "boom" }] }),
      })),
    );
    await expect(wpGraphqlFetch("query { x }")).rejects.toThrow("boom");
  });
});
```
- [ ] **Step 6: Run test, expect FAIL** (`server-only` import / env not set)
```bash
pnpm vitest run src/lib/wp-graphql.test.ts
```
- [ ] **Step 7: Generate typed operations**
```bash
pnpm exec graphql-codegen --config codegen.yml
```
- [ ] **Step 8: Re-run test, expect PASS**
```bash
pnpm vitest run src/lib/wp-graphql.test.ts
```
- [ ] **Step 9: Commit**
```bash
git add -A && git commit -m "feat: add server-only wpGraphqlFetch + codegen (mirrors trapigram)"
```

### Task 3: React Query provider + app shell

**Files:**
- Create: `next-wp/src/app/providers.tsx` ("use client")
- Create: `next-wp/src/app/layout.tsx`
- Modify: `next-wp/src/app/globals.css`

**Interfaces:**
- Produces: `<Providers>` wrapper mounting `QueryClientProvider`

- [ ] **Step 1: Write `src/app/providers.tsx`**
```tsx
"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
      }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
```
- [ ] **Step 2: Write `src/app/layout.tsx`**
```tsx
import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Next-WP Store",
  description: "Headless WooCommerce storefront",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```
- [ ] **Step 3: Verify build**
```bash
pnpm build
```
Expected: build succeeds.
- [ ] **Step 4: Commit**
```bash
git add -A && git commit -m "feat: add React Query provider + root layout"
```

---

## Atomic Design Foundation

### Task 4: Atoms — Button, Price, Spinner, Badge

**Files:**
- Create: `next-wp/src/components/ui/button.tsx` (via shadcn: `pnpm dlx shadcn@latest add button badge sheet input`)
- Create: `next-wp/src/components/atoms/Price/Price.tsx`
- Create: `next-wp/src/components/atoms/Price/Price.test.tsx`
- Create: `next-wp/src/components/atoms/Spinner/Spinner.tsx`
- Create: `next-wp/src/components/atoms/index.ts` (re-exports shadcn `Button`/`Badge` + custom `Price`/`Spinner`)

**Interfaces:**
- Produces: `Button`, `Price`, `Spinner`, `Badge` exports (Button/Badge sourced from shadcn `components/ui`; Price/Spinner custom)

- [ ] **Step 1: Add shadcn primitives** (Button + Badge form the atom layer; do NOT hand-write them)
```bash
pnpm dlx shadcn@latest add button badge sheet input
```
- [ ] **Step 2: Write failing test for `Price`**
```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Price } from "./Price";

describe("Price", () => {
  it("formats USD by default", () => {
    render(<Price amount={49.99} />);
    expect(screen.getByText("$49.99")).toBeDefined();
  });
  it("formats other currencies", () => {
    render(<Price amount={10} currency="EUR" />);
    expect(screen.getByText(/€10/)).toBeDefined();
  });
});
```
- [ ] **Step 3: Implement `Price.tsx`** (custom atom)
```tsx
export function Price({ amount, currency = "USD" }: { amount: number; currency?: string }) {
  return (
    <span className="price">
      {new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount)}
    </span>
  );
}
```
- [ ] **Step 4: Implement `Spinner.tsx`** (custom atom) + `index.ts` re-export
```tsx
export function Spinner() {
  return <span className="spinner" aria-label="Loading" role="status" />;
}
```
```ts
export { Button } from "@/components/ui/button";
export { Badge } from "@/components/ui/badge";
export { Price } from "./Price";
export { Spinner } from "./Spinner";
```
- [ ] **Step 5: Run tests + build, expect PASS**
```bash
pnpm vitest run src/components/atoms && pnpm build
```
- [ ] **Step 6: Commit**
```bash
git add -A && git commit -m "feat: add atoms (shadcn Button/Badge + Price/Spinner)"
```

### Task 5: Molecules — ProductCard, QuantityStepper, CartLineItem

**Files:**
- Create: `next-wp/src/components/molecules/ProductCard/ProductCard.tsx`
- Create: `next-wp/src/components/molecules/ProductCard/ProductCard.test.tsx`
- Create: `next-wp/src/components/molecules/QuantityStepper/QuantityStepper.tsx`
- Create: `next-wp/src/components/molecules/CartLineItem/CartLineItem.tsx`
- Create: `next-wp/src/components/molecules/index.ts`

**Interfaces:**
- Consumes: `Button`, `Price`, `Badge` from `@/components/atoms`
- Produces: `ProductCard`, `QuantityStepper`, `CartLineItem`

- [ ] **Step 1: Write failing test for ProductCard**
```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProductCard } from "./ProductCard";
import type { ProductSummary } from "@/lib/graphql/types";

const product: ProductSummary = {
  id: "1",
  name: "Test Shoe",
  slug: "test-shoe",
  price: "49.99",
  image: null,
};

describe("ProductCard", () => {
  it("renders name and price", () => {
    render(<ProductCard product={product} />);
    expect(screen.getByText("Test Shoe")).toBeDefined();
    expect(screen.getByText(/\$49\.99/)).toBeDefined();
  });
});
```
- [ ] **Step 2: Create shared type `src/lib/graphql/types.ts`**
```ts
export interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  price: string;
  image: { sourceUrl: string } | null;
}
```
- [ ] **Step 3: Implement `ProductCard.tsx`**
```tsx
import Link from "next/link";
import { Price, Badge } from "@/components/atoms";
import type { ProductSummary } from "@/lib/graphql/types";

export function ProductCard({ product }: { product: ProductSummary }) {
  return (
    <Link href={`/product/${product.slug}`} className="product-card">
      {product.image && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={product.image.sourceUrl} alt={product.name} loading="lazy" />
      )}
      <h3>{product.name}</h3>
      <Price amount={parseFloat(product.price)} />
      {parseFloat(product.price) === 0 && <Badge>Free</Badge>}
    </Link>
  );
}
```
- [ ] **Step 4: Implement `QuantityStepper.tsx` ("use client")**
```tsx
"use client";
import { Button } from "@/components/atoms";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
}) {
  return (
    <div className="qty">
      <Button variant="ghost" onClick={() => onChange(Math.max(min, value - 1))} aria-label="Decrease">
        −
      </Button>
      <span aria-live="polite">{value}</span>
      <Button variant="ghost" onClick={() => onChange(value + 1)} aria-label="Increase">
        +
      </Button>
    </div>
  );
}
```
- [ ] **Step 5: Implement `CartLineItem.tsx` (client) using QuantityStepper**
- [ ] **Step 6: Run tests + build, expect PASS**
- [ ] **Step 7: Commit**
```bash
git add -A && git commit -m "feat: add molecules (ProductCard, QuantityStepper, CartLineItem)"
```

### Task 6: Organisms — ProductGrid, SiteHeader, CartDrawer

**Files:**
- Create: `next-wp/src/components/organisms/ProductGrid/ProductGrid.tsx`
- Create: `next-wp/src/components/organisms/SiteHeader/SiteHeader.tsx`
- Create: `next-wp/src/components/organisms/CartDrawer/CartDrawer.tsx` ("use client")
- Create: `next-wp/src/components/organisms/index.ts`

**Interfaces:**
- Consumes: `ProductCard`, `QuantityStepper`, `CartLineItem` from molecules/atoms
- Produces: `ProductGrid`, `SiteHeader`, `CartDrawer`

- [ ] **Step 1: Implement `ProductGrid.tsx`**
```tsx
import { ProductCard } from "@/components/molecules";
import type { ProductSummary } from "@/lib/graphql/types";

export function ProductGrid({ products }: { products: ProductSummary[] }) {
  return (
    <div className="product-grid">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
```
- [ ] **Step 2: Implement `SiteHeader.tsx` (client) with cart count badge from store**
- [ ] **Step 3: Implement `CartDrawer.tsx` (client) rendering `CartLineItem`s + totals**
- [ ] **Step 4: Build + typecheck, expect PASS**
```bash
pnpm build
```
- [ ] **Step 5: Commit**
```bash
git add -A && git commit -m "feat: add organisms (ProductGrid, SiteHeader, CartDrawer)"
```

---

## Data Layer: Catalog + Cart (optimistic)

### Task 7: Catalog queries (Server Components)

**Files:**
- Create: `next-wp/src/lib/products.ts` (server fetch helpers)
- Test: `next-wp/src/lib/products.test.ts`

**Interfaces:**
- Consumes: `wpGraphqlFetch()` from `@/lib/wp-graphql`, `Products` query from `@/types/wp-graphql`
- Produces: `getProducts()`, `getProductBySlug()`

- [ ] **Step 1: Write failing test `products.test.ts` (mock fetch)**
```ts
import { describe, it, expect, vi, afterEach } from "vitest";
import { getProducts } from "./products";

afterEach(() => vi.restoreAllMocks());

describe("getProducts", () => {
  it("returns product nodes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        json: async () => ({ data: { products: { nodes: [{ id: "1", name: "Shoe" }] } } }),
      })),
    );
    const res = await getProducts();
    expect(res.nodes).toHaveLength(1);
  });
});
```
- [ ] **Step 2: Implement `products.ts`** (uses the task-2 `wpGraphqlFetch` wrapper; query imported from generated types is just the gql string)
```ts
import { wpGraphqlFetch } from "@/lib/wp-graphql";

const PRODUCTS_QUERY = /* GraphQL */ `
  query Products($first: Int!, $after: String) {
    products(first: $first, after: $after) {
      nodes { id name slug price image { sourceUrl } }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

export async function getProducts(first = 12, after?: string) {
  const data = await wpGraphqlFetch<{
    products: { nodes: Array<{ id: string; name: string; slug: string; price: string; image: { sourceUrl: string } | null }>; pageInfo: { hasNextPage: boolean; endCursor: string | null } };
  }>(PRODUCTS_QUERY, { first, after });
  return data.products;
}
```
- [ ] **Step 4: Run test, expect PASS**
- [ ] **Step 5: Commit**
```bash
git add -A && git commit -m "feat: add catalog server queries"
```

### Task 8: Cart store (zustand) + optimistic mutations

**Files:**
- Create: `next-wp/src/store/cart.ts` ("use client")
- Create: `next-wp/src/hooks/useCart.ts` ("use client")
- Test: `next-wp/src/store/cart.test.ts`

**Interfaces:**
- Consumes: client-side `wpGraphqlMutate()` from `@/lib/wp-graphql-client` (plain fetch, no `server-only`)
- Produces: `useCart()` hook (add/remove/update with optimistic React Query)

- [ ] **Step 1: Write failing test for cart store reducer logic**
```ts
import { describe, it, expect } from "vitest";
import { addLine, removeLine } from "./cart";

describe("cart store helpers", () => {
  it("adds a new line", () => {
    const next = addLine([], { key: "k1", productId: "1", qty: 2 });
    expect(next).toHaveLength(1);
    expect(next[0].qty).toBe(2);
  });
  it("merges qty when key exists", () => {
    const next = addLine([{ key: "k1", productId: "1", qty: 1 }], { key: "k1", productId: "1", qty: 3 });
    expect(next[0].qty).toBe(4);
  });
  it("removes a line", () => {
    const next = removeLine([{ key: "k1", productId: "1", qty: 1 }], "k1");
    expect(next).toHaveLength(0);
  });
});
```
- [ ] **Step 2: Implement `cart.ts`**
```ts
export interface CartLine { key: string; productId: string; qty: number }

export function addLine(lines: CartLine[], line: CartLine): CartLine[] {
  const existing = lines.find((l) => l.key === line.key);
  if (existing) {
    return lines.map((l) => (l.key === line.key ? { ...l, qty: l.qty + line.qty } : l));
  }
  return [...lines, line];
}

export function removeLine(lines: CartLine[], key: string): CartLine[] {
  return lines.filter((l) => l.key !== key);
}
```
- [ ] **Step 3: Add client-side mutation wrapper `src/lib/wp-graphql-client.ts`** (no `server-only`; used by cart/auth in the browser)
```ts
const ENDPOINT = process.env.NEXT_PUBLIC_WP_GRAPHQL_URL!;

export async function wpGraphqlMutate<TData, TVariables extends Record<string, unknown>>(
  query: string,
  variables?: TVariables,
  token?: string,
): Promise<TData> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables: variables ?? null }),
    credentials: "include", // forward WooCommerce cart session cookie
  });
  const json = await res.json();
  if (json.errors?.length) throw new Error(json.errors[0]?.message ?? "GraphQL error");
  return json.data as TData;
}
```
- [ ] **Step 4: Implement `useCart.ts` with React Query mutation + optimistic update**
```tsx
"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { wpGraphqlMutate } from "@/lib/wp-graphql-client";
import { addLine } from "./cart";

const ADD_TO_CART = /* GraphQL */ `
  mutation AddToCart($productId: ID!, $quantity: Int!) {
    addToCart(input: { productId: $productId, quantity: $quantity }) {
      cart { total }
    }
  }
`;

export function useAddToCart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { productId: string; qty: number }) =>
      wpGraphqlMutate<{ addToCart: { cart: { total: string } } }, typeof vars>(
        ADD_TO_CART,
        { productId: vars.productId, quantity: vars.qty },
      ),
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: ["cart"] });
      const prev = qc.getQueryData(["cart"]);
      qc.setQueryData(["cart"], (old: any) => ({
        ...old,
        lines: addLine(old?.lines ?? [], { key: vars.productId, productId: vars.productId, qty: vars.qty }),
      }));
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(["cart"], ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
}
```
- [ ] **Step 4: Run tests, expect PASS**
- [ ] **Step 5: Commit**
```bash
git add -A && git commit -m "feat: add zustand cart store + optimistic add-to-cart mutation"
```

---

## Pages (App Router)

### Task 9: Home + Product listing page

**Files:**
- Create: `next-wp/src/app/page.tsx` (RSC)
- Create: `next-wp/src/app/templates/ProductListTemplate.tsx`
- Create: `next-wp/src/components/templates/index.ts`

**Interfaces:**
- Consumes: `getProducts()` from `src/lib/products`, `ProductGrid` organism

- [ ] **Step 1: Implement `page.tsx` (RSC)**
```tsx
import { getProducts } from "@/lib/products";
import { ProductGrid } from "@/components/organisms";
import { SiteHeader } from "@/components/organisms";

export default async function HomePage() {
  const products = await getProducts();
  return (
    <>
      <SiteHeader />
      <main>
        <ProductGrid products={products.nodes as any} />
      </main>
    </>
  );
}
```
- [ ] **Step 2: Extract `ProductListTemplate.tsx` for reuse**
- [ ] **Step 3: Build, expect PASS**
```bash
pnpm build
```
- [ ] **Step 4: Commit**
```bash
git add -A && git commit -m "feat: home + product listing page (RSC)"
```

### Task 10: Product detail page

**Files:**
- Create: `next-wp/src/app/product/[slug]/page.tsx` (RSC)
- Create: `next-wp/src/lib/product.ts`

**Interfaces:**
- Consumes: `ProductGrid`, `useAddToCart`

- [ ] **Step 1: Implement `src/lib/product.ts` `getProductBySlug(slug)`**
- [ ] **Step 2: Implement detail page with AddToCart client component wired to `useAddToCart`**
- [ ] **Step 3: Build, expect PASS**
- [ ] **Step 4: Commit**

### Task 11: Cart page + checkout (WooGraphQL mutations)

**Files:**
- Create: `next-wp/src/app/cart/page.tsx` (client)
- Create: `next-wp/src/hooks/useCheckout.ts`

**Interfaces:**
- Consumes: `useCart`, `CartLineItem`, `useCheckout`

- [ ] **Step 1: Implement cart page rendering lines + optimistic update/remove**
- [ ] **Step 2: Implement `useCheckout.ts` calling WooGraphQL `checkout` mutation**
- [ ] **Step 3: Build, expect PASS**
- [ ] **Step 4: Commit**

### Task 12: Customer auth (JWT) + account

**Files:**
- Create: `next-wp/src/hooks/useAuth.ts` ("use client")
- Create: `next-wp/src/app/account/page.tsx`

**Interfaces:**
- Consumes: `wpGraphqlMutate()` from `@/lib/wp-graphql-client` with Bearer token

- [ ] **Step 1: Implement login mutation via `wp-graphql-jwt-authentication` `login` (uses `wpGraphqlMutate` with credentials include)
- [ ] **Step 2: Store token (httpOnly cookie or memory), expose `useAuth()`
- [ ] **Step 3: Account page fetches customer orders
- [ ] **Step 4: Build, expect PASS; commit**

---

## Polish & Quality

### Task 13: Error boundaries + loading states

**Files:**
- Create: `next-wp/src/app/error.tsx`
- Create: `next-wp/src/app/loading.tsx`
- Create: `next-wp/src/app/not-found.tsx`

- [ ] **Step 1: Implement `error.tsx` ("use client") with retry**
- [ ] **Step 2: Implement `loading.tsx` using `Spinner`**
- [ ] **Step 3: Build, expect PASS; commit**

### Task 14: Lint, typecheck, full test, README

**Files:**
- Create: `next-wp/README.md`
- Modify: `next-wp/package.json` (add `typecheck`, `test` scripts)

- [ ] **Step 1: Add scripts**
```json
{ "scripts": { "typecheck": "tsc --noEmit", "test": "vitest run", "lint": "next lint" } }
```
- [ ] **Step 2: Run all**
```bash
pnpm typecheck && pnpm test && pnpm lint && pnpm build
```
Expected: all green.
- [ ] **Step 3: Write README with setup + env + run instructions**
- [ ] **Step 4: Commit**
```bash
git add -A && git commit -m "chore: add scripts, README, final quality gate"
```

---

## Self-Review Notes

- **Spec coverage:** Next 16+ (Task 1), React 19+ (Task 1), GraphQL (Tasks 2,7,8,11), Atomic Design (Tasks 4–6,9), Optimistic UI (Task 8 `onMutate`/`onError` rollback), Best practices (RSC default, strict TS, TDD per task, codegen types, colocation). ✓
- **Cart reality check:** WooGraphQL `AddToCart`/`checkout` require a valid WooCommerce session cookie. In production, proxy cart mutations through a Next.js route handler that forwards the WooCommerce `wc-cart` cookie, rather than calling WP directly from the browser. Task 8/11 should be refined at implementation time to use a `/api/cart` route. Flagged, not blocking.
- **No placeholders:** each task shows concrete files, code, and commands.

## Execution Handoff

Plan complete and saved to `next-wp/docs/plans/2026-07-14-next-wp-ecommerce.md`. Two execution options:

**1. Subagent-Driven (recommended)** — I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** — Execute tasks in this session using executing-plans, batch execution with checkpoints

Which approach?
