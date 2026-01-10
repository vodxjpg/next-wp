// /home/zodx/Desktop/test/next-wp/components/pages/Home/components/page.tsx
"use client";

import HomeHero from "./hero";
import { useGetHomePageQuery } from "@/src/types/blog/index";

type Props = {
  /**
   * Defaults to "/" for the homepage.
   * If your WP homepage URI is different, pass it in.
   */
  uri?: string;
};

export default function HomePage({ uri = "/" }: Props) {
  const { data, isLoading, error } = useGetHomePageQuery(
    { uri },
    {
      staleTime: 60_000,
    },
  );

  if (isLoading) {
    return <div className="w-full px-6 py-10">Loading…</div>;
  }

  if (error instanceof Error) {
    return (
      <div className="w-full px-6 py-10">
        <p className="font-medium">Error</p>
        <p className="mt-2 opacity-80">{error.message}</p>
      </div>
    );
  }

  const node = data?.nodeByUri ?? null;
  const isPage = node?.__typename === "Page";
  const page = isPage ? (node as any) : null;

  const pageTitle: string | null = page?.title ?? null;
  const content: string | null = page?.content ?? null;

  const homePageFields = page?.homePageFields ?? null;

  const heroTitle: string | null = homePageFields?.heroTitle ?? null;
  const heroSubtitle: string | null = homePageFields?.heroSubtitle ?? null;
  const heroCtaText: string | null = homePageFields?.heroCtaText ?? null;
  const heroCtaUrl: string | null = homePageFields?.heroCtaUrl ?? null;

  return (
    <main className="w-full">
      <HomeHero
        pageTitle={pageTitle}
        heroTitle={heroTitle}
        heroSubtitle={heroSubtitle}
        heroCtaText={heroCtaText}
        heroCtaUrl={heroCtaUrl}
      />

      {content ? (
        <section className="w-full px-6 pb-16">
          <div
            className="mx-auto w-full max-w-5xl"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        </section>
      ) : null}
    </main>
  );
}
