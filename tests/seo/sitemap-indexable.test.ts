import { describe, it, expect } from "bun:test";
import fs from "node:fs";
import { getAllTools } from "@/lib/tools";
import { getMonetizationDecision } from "@/data/monetization";

// A sitemap must list only URLs a crawler can index. Static entries in
// scripts/generate-sitemap.ts bypass the monetization indexable filter
// (they are registered first and win the dedup), which is how two
// noindex hubs (/video-tools, which may be indexed since December 2026, and
// /api-key-tester) and three redirect pages (/api-key-testers, /pro, /hire)
// ended up listed at 755 URLs. These
// tests pin the invariant through the real generated sitemap
// (public/sitemap.xml — the single sitemap source; there is no app
// sitemap route), so a static entry can never again smuggle a noindex
// or redirect URL into the sitemap. The prebuild script
// scripts/validate-sitemap-indexable.ts enforces the same invariant on
// the committed public sitemap and on both static lists.

// Sitemap URLs carry the export's trailing slash; registry routes do not.
const toRoute = (url: string): string => {
  const path = url.replace("https://sopkit.space", "") || "/";
  return path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
};

const SITEMAP_XML = fs.readFileSync(
  new URL("../../public/sitemap.xml", import.meta.url),
  "utf8",
);
const SITEMAP_URL_LIST = [...SITEMAP_XML.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (m) => m[1],
);
const ROUTE_SITEMAP_URLS = new Set(SITEMAP_URL_LIST.map(toRoute));

describe("Generated sitemap lists only indexable URLs", () => {
  it("contains no route whose monetization decision is non-indexable", () => {
    const listed: string[] = [];
    for (const tool of getAllTools()) {
      const decision = getMonetizationDecision({
        slug: tool.id,
        category: tool.category,
      });
      if (!decision.indexable && ROUTE_SITEMAP_URLS.has(tool.route)) {
        listed.push(`${tool.route} (id=${tool.id})`);
      }
    }
    expect(listed).toEqual([]);
  });

  it("excludes the four previously listed noindex/redirect routes", () => {
    const excluded = [
      "/api-key-tester",
      "/api-key-testers",
      "/pro",
      "/hire",
    ];
    for (const route of excluded) {
      expect(ROUTE_SITEMAP_URLS.has(route)).toBe(false);
    }
    // Precedent: the literal-noindex YouTube hub was already excluded.
    expect(ROUTE_SITEMAP_URLS.has("/youtube-tools")).toBe(false);
  });

  it("has no duplicate URLs and still lists the bulk of the site", () => {
    const urls = SITEMAP_URL_LIST.map(toRoute);
    expect(new Set(urls).size).toBe(urls.length);
    // The bulk guard used to sit at 700 while 133 standalone "SEO
    // opportunity" doorway pages were listed. Those were retired (see
    // src/seo/redirects/opportunities.json), which took the sitemap
    // to roughly 570 URLs, and the Nov 2026 de-spam pass (~120 thin tool
    // routes removed) to under 500; the floor only needs to catch an
    // emptied map.
    expect(urls.length).toBeGreaterThan(400);
  });
});
