import { describe, expect, it } from "vitest";
import { buildArticleJsonLd, buildWebSiteJsonLd, serializeJsonLd } from "@/lib/structured-data";

describe("buildArticleJsonLd", () => {
  const data = buildArticleJsonLd({
    locale: "en-US",
    pathname: "/posts/demo",
    title: "Demo </script> trip",
    description: "A demo.",
    date: "2026-01-02",
    image: "/trips/demo/cover.jpg",
    tags: ["a", "b"],
    homeLabel: "Home",
    breadcrumbs: [{ name: "Trips", pathname: "/trips" }],
  });
  const [article, breadcrumbs] = data["@graph"] as Record<string, unknown>[];

  it("emits a BlogPosting with absolute, localized URLs", () => {
    expect(article["@type"]).toBe("BlogPosting");
    expect(article.url).toMatch(/^https?:\/\/[^/]+\/en\/posts\/demo$/);
    expect((article.image as string[])[0]).toMatch(/^https?:\/\/.+\/trips\/demo\/cover\.jpg$/);
    expect(article.keywords).toBe("a, b");
  });

  it("ends the breadcrumb trail with the article itself", () => {
    const items = breadcrumbs.itemListElement as { position: number; name: string }[];
    expect(items.map((item) => item.name)).toEqual(["Home", "Trips", "Demo </script> trip"]);
    expect(items.map((item) => item.position)).toEqual([1, 2, 3]);
  });

  it("escapes < so a title cannot close the script tag", () => {
    expect(serializeJsonLd(data)).not.toContain("</script>");
  });
});

describe("buildWebSiteJsonLd", () => {
  it("describes the site in the requested language", () => {
    expect(buildWebSiteJsonLd("zh-CN")).toMatchObject({ "@type": "WebSite", inLanguage: "zh-CN" });
  });
});
