import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const toolsJsonPath = path.join(rootDir, 'src', 'constants', 'tools.json');

const publicDir = path.join(rootDir, 'public');


const BASE_URL: string = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'constants', 'site.json'), 'utf8')).siteUrl;

// lastmod must be the last known content change, not the build date:
// stamping every build's date on unchanged URLs misleads crawlers.
// LAST_MODIFIED (the registry's last content update) is used ONLY for
// static/hub pages. Tool pages use their per-tool date from
// src/data/tool-lastmod.json (last commit touching the tool's page file;
// see scripts/generate-tool-lastmod.ts). The map is required: if it cannot
// be read, or a tool route is missing from it, this script fails loudly
// rather than silently stamping the site-wide date on that tool — the
// validator (scripts/validate-tool-lastmod.ts, run in prebuild before this
// script) already enforces full coverage, so a failure here means the
// checked-in map is damaged, not merely stale.
const LAST_MODIFIED = (() => {
  try {
    const registry = JSON.parse(fs.readFileSync(toolsJsonPath, 'utf8'));
    if (typeof registry?.metadata?.lastUpdated === 'string' && registry.metadata.lastUpdated) {
      return registry.metadata.lastUpdated;
    }
  } catch { /* fall through to the fixed fallback below */ }
  return '2026-09-21';
})();

const toolLastmod: Record<string, string> = (() => {
  try {
    const parsed = JSON.parse(fs.readFileSync(path.join(rootDir, 'src', 'data', 'tool-lastmod.json'), 'utf8'));
    if (parsed && typeof parsed.lastmod === 'object' && parsed.lastmod !== null) {
      return parsed.lastmod;
    }
  } catch { /* fall through to the throw below */ }
  throw new Error('generate-sitemap: src/data/tool-lastmod.json is missing or invalid; run `bun run generate:tool-lastmod` and commit the result.');
})();

console.log('🚀 Generating unified static sitemap.xml...');

// 1. Read tools. Each tool inherits its parent category slug (raw tools.json
// entries carry no category field) — the same derivation getAllTools uses,
// because the monetization decision below needs the real category.
const toolsData = JSON.parse(fs.readFileSync(toolsJsonPath, 'utf8'));
const allTools: Array<{ id: string; name: string; route: string; popular?: boolean; category: string }> = [];

for (const [catKey, category] of Object.entries(toolsData.categories || {}) as any[]) {
  if (category && Array.isArray(category.tools)) {
    const catSlug = category.slug || catKey;
    for (const tool of category.tools) {
      allTools.push({ ...tool, category: tool.category || catSlug });
    }
  }
}

// 3. Static Hub & Landing Pages
// Static entries bypass the monetization indexable filter below (they are
// registered before tools and registerUrl keeps the first registration),
// so a static entry must never name a noindex or redirect page.
// Deliberately EXCLUDED: /video-tools and /api-key-tester (hub pages
// whose generateToolMetadata call renders robots noindex), and
// /api-key-testers, /pro, /hire (bare permanentRedirect pages, 308, no
// indexable content). Enforced by scripts/validate-sitemap-indexable.ts.
// The pages themselves stay live and internally linked.
const staticPages = [
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/tools', priority: '0.95', changefreq: 'daily' },
  { path: '/dev-speed', priority: '0.90', changefreq: 'daily' },
  { path: '/architecture-canvas', priority: '0.90', changefreq: 'daily' },
  { path: '/image-tools', priority: '0.90', changefreq: 'weekly' },
  { path: '/pdf-tools', priority: '0.90', changefreq: 'weekly' },
  { path: '/data-tools', priority: '0.90', changefreq: 'weekly' },
  { path: '/design-tools', priority: '0.88', changefreq: 'weekly' },
  { path: '/security-tools', priority: '0.88', changefreq: 'weekly' },
  { path: '/file-tools', priority: '0.85', changefreq: 'weekly' },
  { path: '/developer-tools', priority: '0.80', changefreq: 'weekly' },
  { path: '/audio-tools', priority: '0.80', changefreq: 'weekly' },
  { path: '/text-tools', priority: '0.80', changefreq: 'weekly' },
  { path: '/seo-tools', priority: '0.85', changefreq: 'weekly' },
  { path: '/privacy-tools', priority: '0.85', changefreq: 'weekly' },
  { path: '/health', priority: '0.80', changefreq: 'weekly' },
  { path: '/calculators', priority: '0.75', changefreq: 'weekly' },
  { path: '/converter-tools', priority: '0.85', changefreq: 'weekly' },
  { path: '/exam-tools', priority: '0.90', changefreq: 'weekly' },
  { path: '/exam-image-tools', priority: '0.92', changefreq: 'weekly' },
  { path: '/student-calculators', priority: '0.90', changefreq: 'weekly' },
  { path: '/student-tools', priority: '0.84', changefreq: 'weekly' },
  { path: '/business-tools', priority: '0.80', changefreq: 'weekly' },
  { path: '/finance-tools', priority: '0.80', changefreq: 'weekly' },
  { path: '/social-media-tools', priority: '0.80', changefreq: 'weekly' },
  { path: '/qr-tools', priority: '0.88', changefreq: 'weekly' },
  { path: '/device-tests', priority: '0.88', changefreq: 'weekly' },
  { path: '/ai-tools', priority: '0.90', changefreq: 'weekly' },
  { path: '/ai-writing-tools', priority: '0.80', changefreq: 'weekly' },
  { path: '/generators', priority: '0.80', changefreq: 'weekly' },
  { path: '/other-tools', priority: '0.75', changefreq: 'weekly' },
  { path: '/extraction-tools', priority: '0.90', changefreq: 'weekly' },
  { path: '/packages', priority: '0.90', changefreq: 'daily' },
  { path: '/startup-directories', priority: '0.85', changefreq: 'daily' },
  { path: '/new-tools', priority: '0.80', changefreq: 'daily' },
  { path: '/pricing', priority: '0.70', changefreq: 'monthly' },
  { path: '/resources', priority: '0.70', changefreq: 'monthly' },
  { path: '/trust-center', priority: '0.70', changefreq: 'monthly' },
  { path: '/blog', priority: '0.80', changefreq: 'daily' },
  { path: '/tool-guides', priority: '0.70', changefreq: 'weekly' },
  { path: '/about', priority: '0.70', changefreq: 'monthly' },
  { path: '/editorial-policy', priority: '0.65', changefreq: 'monthly' },
  { path: '/how-we-test-tools', priority: '0.65', changefreq: 'monthly' },
  { path: '/contact', priority: '0.70', changefreq: 'monthly' },
  { path: '/privacy', priority: '0.70', changefreq: 'monthly' },
  { path: '/terms', priority: '0.70', changefreq: 'monthly' },
  { path: '/dmca', priority: '0.60', changefreq: 'monthly' },
  { path: '/services', priority: '0.75', changefreq: 'monthly' },
  { path: '/advertise', priority: '0.70', changefreq: 'monthly' },
  { path: '/embed-tools', priority: '0.70', changefreq: 'monthly' },
  { path: '/best-free-alternative-to-chatgpt', priority: '0.65', changefreq: 'monthly' },
  { path: '/best-free-converters-in-2026', priority: '0.65', changefreq: 'monthly' },
  { path: '/best-free-tools-for-students', priority: '0.65', changefreq: 'monthly' },
  { path: '/how-to-format-json-properly', priority: '0.65', changefreq: 'monthly' },
  { path: '/tools-for-developers', priority: '0.65', changefreq: 'monthly' },
  { path: '/top-10-json-tools-online', priority: '0.65', changefreq: 'monthly' },
  { path: '/ai-tools-alternatives-free', priority: '0.65', changefreq: 'monthly' },
  { path: '/best-free-ilovepdf-alternatives', priority: '0.65', changefreq: 'monthly' },
  { path: '/best-free-adobe-acrobat-alternatives', priority: '0.65', changefreq: 'monthly' },
  { path: '/best-free-canva-alternatives', priority: '0.65', changefreq: 'monthly' },
];

interface SitemapEntry {
  url: string;
  lastmod: string;
  changefreq: string;
  priority: string;
}

const entriesMap = new Map<string, SitemapEntry>();

// Mirrors buildCanonicalUrl (src/seo/canonical.ts): the site exports with
// trailingSlash: true, so page URLs end with "/" (root stays "/") and only
// file-like paths (an extension on the last segment) stay slashless. A
// slashless page URL in the sitemap would 301 on GitHub Pages.
function normalizeUrl(rawUrl: string): string {
  let url = rawUrl.trim();
  if (!url.startsWith('http')) {
    url = `${BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
  }
  try {
    const u = new URL(url);
    const collapsed = u.pathname.replace(/\/+/g, '/');
    const stripped = collapsed.length > 1 && collapsed.endsWith('/')
      ? collapsed.slice(0, -1)
      : collapsed;
    const lastSegment = stripped.split('/').pop() ?? '';
    const isFile = /\.[a-z0-9]{1,8}$/i.test(lastSegment);
    const pathname = stripped === '/' || isFile ? stripped : `${stripped}/`;
    return `${u.origin}${pathname}`;
  } catch {
    return url;
  }
}

function registerUrl(rawUrl: string, priority = '0.80', changefreq = 'weekly', lastmod = LAST_MODIFIED) {
  const url = normalizeUrl(rawUrl);
  if (!entriesMap.has(url)) {
    entriesMap.set(url, { url, lastmod, changefreq, priority });
  }
}

// 1. Add static pages
for (const p of staticPages) {
  registerUrl(p.path, p.priority, p.changefreq);
}

// Package docs: one page per publishable workspace in packages/.
for (const dir of fs.readdirSync(path.join(rootDir, 'packages'), { withFileTypes: true })) {
  if (dir.isDirectory() && fs.existsSync(path.join(rootDir, 'packages', dir.name, 'package.json'))) {
    registerUrl(`/packages/${dir.name}`, '0.70', 'monthly');
  }
}

// 2. Add tools. Inclusion uses the monetization decision:
// generateToolMetadata emits noindex for non-indexable tools, so those
// URLs must not appear in the sitemap. Do NOT
// reintroduce a hand-rolled slug/category regex here — it drifted from the
// decision function and listed 45 noindex tools (every youtube-* tool, saver
// tools, credit-card-validator, ...). If the decision module cannot load,
// this script must fail loudly rather than emit a wrong sitemap, so there
// is deliberately no fallback here.
const { getMonetizationDecision } = await import('../src/data/monetization');
const { isCuratedContent } = await import('../src/data/content-curation');
for (const tool of allTools) {
  if (!tool.route || !tool.route.startsWith('/')) continue;
  if (tool.route.includes('?')) continue;
  if (tool.route.startsWith('/search')) continue;
  if (!getMonetizationDecision({ slug: tool.id, category: tool.category }).indexable) continue;
  if (!isCuratedContent(tool.id)) continue;
  const priority = tool.popular ? '0.90' : '0.75';
  const perToolLastmod = toolLastmod[tool.route];
  if (!perToolLastmod) {
    throw new Error(`generate-sitemap: no per-tool lastmod for ${tool.route}; run \`bun run generate:tool-lastmod\` and commit the result.`);
  }
  registerUrl(tool.route, priority, 'weekly', perToolLastmod);
}

// 3. Add blog archive pages and posts. Import the real article list: the old
// regex scrape of blog-data.ts only matched the unquoted-key entry style
// (`slug: "..."`) and silently dropped the 67 JSON-style entries
// (`"slug": "..."`), along with archive pages 4-9. Posts use their own
// article date as lastmod, matching the route sitemap. No silent fallback:
// a failed import must fail the script, not emit a partial sitemap.
const { blogs } = await import('../src/constants/blog-data');
const blogArchivePages = Math.max(1, Math.ceil(blogs.length / 12));
for (let page = 2; page <= blogArchivePages; page++) {
  registerUrl(`/blog/page/${page}`, '0.75', 'daily');
}
for (const article of blogs) {
  registerUrl(`/blog/${article.slug}`, '0.70', 'monthly', article.dateModified ?? article.date);
}

// 4. Add SEO opportunity pages
try {
  const { seoOpportunities } = await import('../src/data/seo-opportunities');
  if (Array.isArray(seoOpportunities)) {
    for (const opp of seoOpportunities) {
      // Only standalone opportunities own
      // a URL; the rest enrich a tool page that is already registered.
      if (opp.standalone && opp.route) {
        const priority = opp.priority === 1 ? '0.90' : opp.priority === 2 ? '0.86' : '0.84';
        registerUrl(opp.route, priority, 'weekly');
      }
    }
  }
} catch (err) {
  console.warn('Notice: Could not load seoOpportunities directly, falling back:', (err as Error).message);
}

// 5. Add Intent landing pages
try {
  const { intentData } = await import('../src/lib/intent-data');
  if (intentData && typeof intentData === 'object') {
    for (const slug of Object.keys(intentData)) {
      // Same monetization decision (slug only, no category here).
      if (!getMonetizationDecision({ slug }).indexable) continue;
      registerUrl(`/${slug}`, '0.85', 'weekly');
    }
  }
} catch (err) {
  console.warn('Notice: Could not load intentData directly, falling back:', (err as Error).message);
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

const urlNodes: string[] = [];
for (const entry of entriesMap.values()) {
  urlNodes.push(`  <url>
    <loc>${escapeXml(entry.url)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`);
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlNodes.join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
console.log(`✅ Generated unified public/sitemap.xml with ${entriesMap.size} URLs.`);

// robots.txt is NOT generated here: src/app/robots.ts is the single source
// of truth for the crawl policy. Conversely this script is the single
// source for sitemap.xml (public/sitemap.xml, copied into out/ by the
// static export); there is deliberately no app sitemap route, which would
// also claim out/sitemap.xml and drift from this generator.
