import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SearchExperience } from "@/components/search-experience";
import { SiteNav } from "@/components/site-nav";
import { createPageMetadata } from "@/lib/metadata";
import { resolveLocale, type LocaleParams } from "@/i18n/locale";

type PageProps = {
  params: LocaleParams;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "Search" });

  return {
    ...createPageMetadata({
      title: t("metadataTitle"),
      description: t("metadataDescription"),
      pathname: "/search",
      locale,
      keywords: ["travel search", "cycling search", "trip finder", "destination search", "route search"],
    }),
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function SearchPage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "Search" });

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-5 pb-20 pt-10 sm:px-8 lg:px-10">
      <SiteNav current="search" />
      <Suspense
        fallback={<SearchExperienceFallback eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />}
      >
        <SearchExperience />
      </Suspense>
    </main>
  );
}

// Server-rendered stand-in until the client search loads: real heading and intro
// (so the page has an <h1> without JavaScript), skeleton for the interactive parts.
function SearchExperienceFallback({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <section>
      <div className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-neutral-950 sm:p-8">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">{eyebrow}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-3 text-sm leading-7 text-neutral-600 dark:text-neutral-300 sm:text-base">{intro}</p>
        </div>
        <div className="mt-6 h-12 animate-pulse rounded-2xl bg-neutral-200 dark:bg-neutral-800" />
      </div>
    </section>
  );
}
