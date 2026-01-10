import { NextResponse } from "next/server";

export const runtime = "nodejs";

type GraphqlRequestBody = {
  query?: unknown;
  variables?: unknown;
};

export async function POST(req: Request) {
  // Keep it simple: use env if set, otherwise fallback to your Fly URL
  const endpoint =
    process.env.WP_GRAPHQL_ENDPOINT ?? "https://test-wordpress.fly.dev/graphql";

  let body: GraphqlRequestBody;
  try {
    body = (await req.json()) as GraphqlRequestBody;
  } catch {
    return NextResponse.json(
      { errors: [{ message: "Invalid JSON body sent to /api/wpgraphql" }] },
      { status: 400 },
    );
  }

  const query = typeof body.query === "string" ? body.query : null;
  const variables = body.variables ?? null;

  if (!query) {
    return NextResponse.json(
      { errors: [{ message: "Missing 'query' string in body" }] },
      { status: 400 },
    );
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  const token = process.env.WP_GRAPHQL_AUTH_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;

  let upstream: Response;
  try {
    upstream = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({ query, variables }),
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown fetch error";
    return NextResponse.json(
      { errors: [{ message: `Failed to reach WPGraphQL endpoint: ${message}` }] },
      { status: 502 },
    );
  }

  const text = await upstream.text();

  // If WordPress returned HTML (common on 404/500), return a JSON error instead
  const ct = upstream.headers.get("content-type") ?? "";
  const looksJson = ct.includes("application/json") || text.trim().startsWith("{");

  if (!looksJson) {
    return NextResponse.json(
      {
        errors: [
          {
            message:
              "WPGraphQL upstream did not return JSON. Check endpoint and WPGraphQL plugin.",
          },
        ],
        debug: {
          status: upstream.status,
          contentType: ct,
          sample: text.slice(0, 300),
        },
      },
      { status: 502 },
    );
  }

  return new NextResponse(text, {
    status: upstream.status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}
