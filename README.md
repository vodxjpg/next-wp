# next-wp

A headless WooCommerce storefront built with Next.js, powered by WordPress + WPGraphQL as the commerce backend.

The app fetches the product catalog from WordPress via WPGraphQL (server-side, in React Server Components) and renders a product grid, product detail pages, a cart, and an account area using an Atomic Design component structure. Cart mutations and optimistic UI are handled client-side with TanStack Query.

## Stack

- **Next.js 16** (App Router, React Server Components, Turbopack)
- **React 19**
- **pnpm** (package manager)
- **Tailwind CSS v4** (via `@tailwindcss/postcss`)
- **shadcn** (component primitives, `@base-ui/react`)
- **TanStack Query v5** (data fetching / mutations / optimistic UI)
- **WPGraphQL + WooGraphQL** (GraphQL commerce API on WordPress)
- **GraphQL Code Generator** (typed operations from `schema.json`)
- **Vitest + Testing Library** (unit/component tests)
- **ESLint 9** (flat config) + **TypeScript** (strict)

## Prerequisites

A WordPress site with the following plugins installed and active:

- **WooCommerce** — the commerce engine.
- **WPGraphQL** — exposes the WordPress/ACF data over GraphQL.
- **WooGraphQL** — adds WooCommerce types/mutations (products, cart, checkout) to WPGraphQL.
- **WPGraphQL JWT Authentication** — issues JWTs used by browser-side cart/auth requests (requires an Application Password / consumer pair, not your account password).

The GraphQL endpoint must be reachable at `https://<your-wp-site>/graphql`.

## Environment variables

Copy the values into a `.env.local` file at the project root:

| Variable | Scope | Purpose |
| --- | --- | --- |
| `WP_GRAPHQL_ENDPOINT` | server | Full WPGraphQL URL. Used by server-side catalog fetches (`wpGraphqlFetch`) **and** by the `/api/wp` proxy that forwards all browser-side cart/auth/checkout requests. |
| `WP_GRAPHQL_REVALIDATE` | server | Revalidation window (seconds) for cached fetches / ISR. |
| `WP_GRAPHQL_TIMEOUT_MS` | server | Request timeout for server-side GraphQL calls. |

> **No public client URL needed.** All browser-side GraphQL (cart, auth, checkout) now goes through the same-origin Next.js route handler at `/api/wp`, which forwards requests to `WP_GRAPHQL_ENDPOINT` and relays the WooCommerce `wc-cart` session cookie and JWT `Authorization` header. This removes the previous cross-origin CORS/cookie problem.

Example:

```bash
WP_GRAPHQL_ENDPOINT=https://shop.example.com/graphql
WP_GRAPHQL_REVALIDATE=60
WP_GRAPHQL_TIMEOUT_MS=8000
NEXT_PUBLIC_WP_GRAPHQL_URL=https://shop.example.com/graphql
```

> **Auth note:** Login/registration use credentials entered by the user at runtime (the `login` mutation sends the user-supplied username/password). No server-side JWT env vars are required.

## Setup

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | Command | Description |
| --- | --- | --- |
| `dev` | `next dev` | Start the dev server (Turbopack). |
| `build` | `next build` | Production build. |
| `start` | `next start` | Serve the production build. |
| `lint` | `eslint` | Lint the project (flat config). |
| `typecheck` | `tsc --noEmit` | Type-check without emitting. |
| `test` | `vitest run` | Run the unit/component test suite once. |

Run the full quality gate:

```bash
pnpm typecheck && pnpm test && pnpm lint && pnpm build
```

## Known next steps

- **Real GraphQL schema:** `schema.json` is a local mock used for codegen. Once WordPress/WPGraphQL is reachable, run `pnpm introspect` (writes `schema.json` from `WP_GRAPHQL_ENDPOINT`) followed by `pnpm codegen` to regenerate typed operations against the actual WooGraphQL schema. Inline query strings in `src/hooks/*` are not yet covered by codegen — move them into `src/graphql/*.graphql` documents to fully type-check them.
- **Page rendering mode:** Pages are `force-dynamic` today so the build runs without a live backend; remove it (or set a `next:{revalidate}`) once WPGraphQL is reachable to enable ISR caching.
- **Expanded catalog data:** Product queries currently fetch only `id/name/slug/price/image`. Add description, gallery, variations, categories, and filtering/search when the real schema is in place.
