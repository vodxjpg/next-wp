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
