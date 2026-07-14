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
| `WP_GRAPHQL_ENDPOINT` | server | Full WPGraphQL URL used by server-side catalog fetches (`wpGraphqlFetch`). |
| `WP_GRAPHQL_REVALIDATE` | server | Revalidation window (seconds) for cached fetches / ISR. |
| `WP_GRAPHQL_TIMEOUT_MS` | server | Request timeout for server-side GraphQL calls. |
| `NEXT_PUBLIC_WP_GRAPHQL_URL` | client | Public WPGraphQL URL used by browser-side cart/auth mutations (`wpGraphQLMutate`). |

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

- **Cart proxy route:** Cart mutations currently call WordPress directly from the browser (`wpGraphQLMutate`). Because WooGraphQL `AddToCart` / `checkout` require a valid WooCommerce `wc-cart` session cookie, these should later be proxied through a Next.js `/api/cart` route handler that forwards the `wc-cart` cookie server-side, rather than issuing browser requests directly to WP.
- **Real GraphQL schema:** `schema.json` is a local mock used for codegen. It should be replaced with real introspection output from a live WordPress/WPGraphQL instance (`graphql-codegen` introspection) so generated types reflect the actual schema.
- **Page rendering mode:** Pages are `force-dynamic` today so the build runs without a live backend; remove it (or set a `next:{revalidate}`) once WPGraphQL is reachable to enable ISR caching.
