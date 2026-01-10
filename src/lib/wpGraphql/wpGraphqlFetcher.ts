export type GraphqlError = {
  message?: string;
};

export type GraphqlResponse<TData> = {
  data?: TData;
  errors?: GraphqlError[];
};

export function wpGraphqlFetcher<TData, TVariables>(
  query: string,
  variables?: TVariables,
  headers?: RequestInit["headers"],
) {
  return async (): Promise<TData> => {
    const res = await fetch("/api/wpgraphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(headers ?? {}),
      },
      body: JSON.stringify({ query, variables: variables ?? null }),
    });

    const text = await res.text();

    let json: GraphqlResponse<TData> | null = null;
    try {
      json = JSON.parse(text) as GraphqlResponse<TData>;
    } catch {
      // This is the exact issue you're seeing — non-JSON came back.
      const preview = text.slice(0, 300);
      throw new Error(
        `WPGraphQL returned non-JSON (status ${res.status}). First 300 chars:\n${preview}`,
      );
    }

    if (!res.ok) {
      const msg =
        json?.errors?.[0]?.message ?? `WPGraphQL request failed (${res.status})`;
      throw new Error(msg);
    }

    if (json.errors?.length) {
      throw new Error(json.errors[0]?.message ?? "GraphQL Error");
    }

    if (!json.data) {
      throw new Error("GraphQL Error: Missing data in response");
    }

    return json.data;
  };
}
