// /home/zodx/Desktop/test/next-wp/components/pages/Home/components/HomeHero.tsx
import Link from "next/link";

type Props = {
  pageTitle?: string | null;
  heroTitle?: string | null;
  heroSubtitle?: string | null;
  heroCtaText?: string | null;
  heroCtaUrl?: string | null;
};

export default function HomeHero({
  pageTitle,
  heroTitle,
  heroSubtitle,
  heroCtaText,
  heroCtaUrl,
}: Props) {
  const title = heroTitle ?? pageTitle ?? "Home";
  const subtitle = heroSubtitle ?? null;

  const ctaText = heroCtaText ?? null;
  const ctaUrl = heroCtaUrl ?? null;
  const showCta = Boolean(ctaText && ctaUrl);

  return (
    <section className="w-full px-6 py-10">
      <div className="mx-auto w-full max-w-5xl">
        <h1 className="text-3xl font-semibold leading-tight">{title}</h1>

        {subtitle ? (
          <p className="mt-3 max-w-2xl text-base leading-relaxed opacity-80">
            {subtitle}
          </p>
        ) : null}

        {showCta ? (
          <div className="mt-6">
            <Link
              href={ctaUrl as string}
              className="inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium ring-1 ring-inset"
            >
              {ctaText}
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
