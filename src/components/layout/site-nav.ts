/**
 * Site chrome navigation data, shared by the header, the footer and the
 * homepage. Plain data only: this module is imported by client components, so
 * it must never import the tool registry (tools.json). Counts come from the
 * generated tool-stats module.
 */
import { STATIC_ROUTES } from "@/constants/routes";

export interface HubCategory {
	/** Registry category key in tools.json (also the CATEGORY_TOOL_COUNTS key). */
	key: string;
	/** Visible name. */
	name: string;
	/** Hub page route (no trailing slash; wrap with pageHref when linking). */
	href: string;
	/** One-line, factual description of what the hub covers. */
	blurb: string;
}

/**
 * Categories that have a real hub page, in the order a visitor is most likely
 * to need them. YouTube and video hubs are intentionally left out of the site
 * chrome: the monetization rules treat both categories as risky, so the
 * header, footer and homepage do not promote them.
 */
export const HUB_CATEGORIES: readonly HubCategory[] = [
	{ key: "pdf", name: "PDF tools", href: "/pdf-tools", blurb: "Merge, split, compress, convert, OCR and protect PDF files." },
	{ key: "image", name: "Image tools", href: "/image-tools", blurb: "Compress, resize, crop, convert, vectorize and edit images." },
	{ key: "data", name: "Data & SQLite", href: "/data-tools", blurb: "CSV viewer and editor, Excel, JSON, SQLite queries, XML and GeoJSON." },
	{ key: "developer", name: "Developer tools", href: "/developer-tools", blurb: "Formatters, regex, timestamps, code converters and network tools." },
	{ key: "text", name: "Text tools", href: "/text-tools", blurb: "Count words, edit Markdown, clean text, diff and format subtitles." },
	{ key: "design", name: "Design & 3D", href: "/design-tools", blurb: "Color contrast, CSS grids, SVG optimizer, Mermaid diagrams and 3D viewer." },
	{ key: "security", name: "Security tools", href: "/security-tools", blurb: "AES-256-GCM encryption, checksums, TOTP codes and key pairs." },
	{ key: "files", name: "File & Archive tools", href: "/file-tools", blurb: "ZIP files, hex viewer, file type check, duplicates and batch rename." },
	{ key: "calculators", name: "Calculators", href: "/calculators", blurb: "Finance, loan, GPA, science, math and construction calculators." },
	{ key: "utilities", name: "Utility tools", href: "/other-tools", blurb: "Unit converters, QR codes, barcodes, world clock and timers." },
	{ key: "business", name: "Business tools", href: "/business-tools", blurb: "Invoices, quotes, purchase orders, receipts and margin calculators." },
	{ key: "social", name: "Social media tools", href: "/social-media-tools", blurb: "Posts, banners and link previews in the right size, character limits and threads." },
	{ key: "exam-tools", name: "Exam form tools", href: "/exam-tools", blurb: "Resize photos and signatures to official exam form limits." },
	{ key: "privacy-tools", name: "Privacy compliance", href: "/privacy-tools", blurb: "Check passwords, emails, headers and policies without signing up." },
	{ key: "generators", name: "Generators", href: "/generators", blurb: "Names, bios, captions, letters and other writing helpers." },
	{ key: "ai-tools", name: "AI prompt tools", href: "/ai-tools", blurb: "Build and check prompts, count tokens and clean up AI answers." },
	{ key: "extraction", name: "Extraction tools", href: "/extraction-tools", blurb: "Pull URLs, emails, numbers and fields out of text, HTML and CSV." },
	{ key: "seo", name: "SEO tools", href: "/seo-tools", blurb: "Sitemaps, robots.txt, JSON-LD, meta tags and SERP previews." },
	{ key: "audio", name: "Audio tools", href: "/audio-tools", blurb: "Trim, convert, equalize, join, record and inspect audio locally." },
	{ key: "health", name: "Health calculators", href: "/health", blurb: "BMR, daily calories, macros, ideal weight and body-fat estimates." },
];

export interface NavLink {
	label: string;
	href: string;
}

/** Primary header destinations. */
export const PRIMARY_NAV: readonly NavLink[] = [
	{ label: "All tools", href: STATIC_ROUTES.TOOLS },
	{ label: "Guides", href: STATIC_ROUTES.TOOL_GUIDES },
	{ label: "Blog", href: STATIC_ROUTES.BLOG },
	{ label: "About", href: STATIC_ROUTES.ABOUT },
];

/** Company, trust and legal pages. Rendered in the footer on every page. */
export const COMPANY_LINKS: readonly NavLink[] = [
	{ label: "About", href: STATIC_ROUTES.ABOUT },
	{ label: "Contact", href: STATIC_ROUTES.CONTACT },
	{ label: "Pricing", href: "/pricing" },
	{ label: "Trust center", href: "/trust-center" },
	{ label: "How we test tools", href: "/how-we-test-tools" },
	{ label: "Editorial policy", href: STATIC_ROUTES.EDITORIAL_POLICY },
	{ label: "Privacy policy", href: STATIC_ROUTES.PRIVACY },
	{ label: "Terms of service", href: STATIC_ROUTES.TERMS },
	{ label: "DMCA", href: STATIC_ROUTES.DMCA },
	{ label: "Advertise", href: "/advertise" },
];

export const RESOURCE_LINKS: readonly NavLink[] = [
	{ label: "All tools", href: STATIC_ROUTES.TOOLS },
	{ label: "New tools", href: STATIC_ROUTES.NEW_TOOLS },
	{ label: "Tool guides", href: STATIC_ROUTES.TOOL_GUIDES },
	{ label: "Blog", href: STATIC_ROUTES.BLOG },
	{ label: "Embed a tool", href: STATIC_ROUTES.TOOL_ID },
	{ label: "Embeddable tools", href: "/embed-tools" },
	{ label: "NPM packages", href: STATIC_ROUTES.PACKAGES },
	{ label: "Developer resources", href: "/resources" },
	{ label: "Startup directories", href: "/startup-directories" },
];

// Hand-picked everyday tools. Resolved against the registry at build time, so
// a retired id simply drops out instead of rendering a dead link.
export const POPULAR_TOOL_IDS = [
	"pdf-merger",
	"image-compressor",
	"pdf-compressor",
	"image-resizer",
	"json-formatter",
	"image-to-pdf",
	"word-counter",
	"qr-code-generator",
	"password-generator",
	"emi-calculator",
	"cgpa-calculator",
	"case-converter",
];
