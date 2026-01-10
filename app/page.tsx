import type { Metadata } from "next";
import HomePage from "@/components/pages/Home/components/page";

type GraphqlResponse<T> = {
  data?: T;
  errors?: Array<{ message?: string }>;
};

async function wpGraphql<TData, TVariables>(
  query: string,
  variables: TVariables,
): Promise<TData> {
  const endpoint =
    process.env.WP_GRAPHQL_ENDPOINT ?? "https://test-wordpress.fly.dev/graphql";

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 60 },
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

const HOME_SEO_QUERY = `
query HomeSeo($uri: String!) {
  nodeByUri(uri: $uri) {
    __typename
    ... on Page {
      seo {
        title
        metaDesc
        opengraphTitle
        opengraphDescription
      }
    }
  }
}
`;

export async function generateMetadata(): Promise<Metadata> {
  const data = await wpGraphql<
    {
      nodeByUri?: {
        __typename?: string;
        seo?: {
          title?: string | null;
          metaDesc?: string | null;
          opengraphTitle?: string | null;
          opengraphDescription?: string | null;
        } | null;
      } | null;
    },
    { uri: string }
  >(HOME_SEO_QUERY, { uri: "/" });

  const page = data.nodeByUri?.__typename === "Page" ? data.nodeByUri : null;
  const seo = page?.seo ?? null;

  const title = seo?.opengraphTitle ?? seo?.title ?? "Home";
  const description = seo?.opengraphDescription ?? seo?.metaDesc ?? undefined;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
    },
  };
}

export default function Page() {
  return <HomePage uri="/" />;
}
