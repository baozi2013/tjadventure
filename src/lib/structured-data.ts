import { getLocalizedPathname, type Locale } from "@/i18n/routing";
import { DEFAULT_DESCRIPTIONS, SITE_NAME, getAbsoluteUrl } from "@/lib/metadata";

type JsonLdObject = Record<string, unknown>;

function toAbsolute(urlOrPath: string) {
  return /^https?:\/\//.test(urlOrPath) ? urlOrPath : getAbsoluteUrl(urlOrPath);
}

const publisher = () => ({
  "@type": "Organization",
  name: SITE_NAME,
  url: getAbsoluteUrl("/"),
});

export function buildWebSiteJsonLd(locale: Locale): JsonLdObject {
  const homeUrl = getAbsoluteUrl(getLocalizedPathname("/", locale));
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: homeUrl,
    description: DEFAULT_DESCRIPTIONS[locale],
    inLanguage: locale,
    publisher: publisher(),
  };
}

type ArticleInput = {
  locale: Locale;
  pathname: string;
  title: string;
  description: string;
  date: string;
  image: string;
  tags?: string[];
  section?: string;
  /** Breadcrumb trail between Home and the article itself. */
  breadcrumbs: { name: string; pathname: string }[];
  homeLabel: string;
};

/** BlogPosting + BreadcrumbList for a post or ride page. */
export function buildArticleJsonLd(input: ArticleInput): JsonLdObject {
  const url = getAbsoluteUrl(getLocalizedPathname(input.pathname, input.locale));
  const crumbs = [
    { name: input.homeLabel, pathname: "/" },
    ...input.breadcrumbs,
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: input.title,
        description: input.description,
        image: [toAbsolute(input.image)],
        datePublished: input.date,
        inLanguage: input.locale,
        url,
        mainEntityOfPage: url,
        ...(input.section ? { articleSection: input.section } : {}),
        ...(input.tags?.length ? { keywords: input.tags.join(", ") } : {}),
        author: publisher(),
        publisher: publisher(),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          ...crumbs.map((crumb, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: crumb.name,
            item: getAbsoluteUrl(getLocalizedPathname(crumb.pathname, input.locale)),
          })),
          { "@type": "ListItem", position: crumbs.length + 1, name: input.title, item: url },
        ],
      },
    ],
  };
}

/** Serialize for a <script type="application/ld+json"> tag; escapes "<" per the Next.js JSON-LD guide. */
export function serializeJsonLd(data: JsonLdObject) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
