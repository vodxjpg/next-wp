import { NextRequest, NextResponse } from "next/server";

const ENDPOINT = process.env.WP_GRAPHQL_ENDPOINT;

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!ENDPOINT) {
    return NextResponse.json(
      { errors: [{ message: "Missing WP_GRAPHQL_ENDPOINT" }] },
      { status: 500 },
    );
  }

  const body = await req.text();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const auth = req.headers.get("authorization");
  if (auth) headers["Authorization"] = auth;

  const incomingCookies = req.cookies.getAll();
  if (incomingCookies.length) {
    headers["Cookie"] = incomingCookies
      .map((c) => `${c.name}=${c.value}`)
      .join("; ");
  }

  const upstream = await fetch(ENDPOINT, {
    method: "POST",
    headers,
    body,
  });

  const text = await upstream.text();

  const res = new NextResponse(text, {
    status: upstream.status,
    headers: { "Content-Type": "application/json" },
  });

  for (const cookie of upstream.headers.getSetCookie?.() ?? []) {
    res.headers.append("Set-Cookie", cookie);
  }

  return res;
}
