/**
 * Cross-category collections and editorial guides that have their own page but
 * belong to no registry category. Without these links the pages are only
 * reachable from sitemap.xml. Plain data: safe to import from any component.
 */
export interface CollectionLink {
	title: string;
	href: string;
	blurb: string;
	/** Registry category keys whose tool pages should link here. */
	categories: readonly string[];
}

export const TOOL_COLLECTIONS: readonly CollectionLink[] = [
	{ title: "Device tests", href: "/device-tests", blurb: "Mic, webcam, speaker, controller, mouse and screen checks.", categories: ["utilities"] },
	{ title: "Unit converters", href: "/unit-converters", blurb: "Length, pressure, energy, data size and more, sorted by what you measure.", categories: ["utilities", "calculators"] },
	{ title: "Date and time tools", href: "/date-time-tools", blurb: "Date maths, durations, countdowns, time zones and timestamps.", categories: ["utilities", "calculators"] },
	{ title: "Student tools", href: "/student-tools", blurb: "Notes, citations, grades and assignment helpers.", categories: ["exam-tools"] },
	{ title: "Student calculators", href: "/student-calculators", blurb: "CGPA, percentage, attendance and marks.", categories: ["calculators", "exam-tools"] },
	{ title: "Exam image tools", href: "/exam-image-tools", blurb: "Photos and signatures sized for application forms.", categories: ["exam-tools", "image"] },
	{ title: "Finance tools", href: "/finance-tools", blurb: "Loans, tax, interest and margins.", categories: ["calculators", "business"] },
	{ title: "QR tools", href: "/qr-tools", blurb: "Create and read QR codes for links, WiFi and payments.", categories: ["utilities", "generators"] },
	{ title: "Converter tools", href: "/converter-tools", blurb: "Image formats, Base64 and URL encoding.", categories: ["utilities", "data", "audio"] },
	{ title: "AI writing tools", href: "/ai-writing-tools", blurb: "Prompt builders, token counts and text clean-up.", categories: ["ai-tools", "generators", "text"] },
];

export const GUIDE_PAGES: readonly CollectionLink[] = [
	{ title: "Best free iLovePDF alternatives", href: "/best-free-ilovepdf-alternatives", blurb: "PDF suites compared by limits and privacy.", categories: ["pdf"] },
	{ title: "Best free Adobe Acrobat alternatives", href: "/best-free-adobe-acrobat-alternatives", blurb: "Editing, signing and converting without Acrobat.", categories: ["pdf"] },
	{ title: "Convert PDF to Word without an email", href: "/pdf-to-word-without-email", blurb: "Get an editable document with no account.", categories: ["pdf"] },
	{ title: "Best free Canva alternatives", href: "/best-free-canva-alternatives", blurb: "Design tools for quick graphics.", categories: ["design", "image"] },
	{ title: "Resize an image for Instagram", href: "/resize-image-for-instagram", blurb: "Post, story and profile dimensions.", categories: ["image", "social"] },
	{ title: "Twitter card generator", href: "/online-twitter-card-generator-free", blurb: "Preview tags for shared links.", categories: ["social", "seo"] },
	{ title: "How to format JSON properly", href: "/how-to-format-json-properly", blurb: "Syntax rules, common errors and fixes.", categories: ["developer", "data"] },
	{ title: "Top 10 JSON tools online", href: "/top-10-json-tools-online", blurb: "Formatters, validators and converters.", categories: ["developer", "data"] },
	{ title: "Best free converters in 2026", href: "/best-free-converters-in-2026", blurb: "File, data and media converters compared.", categories: ["audio", "video", "files"] },
	{ title: "Best free alternative to ChatGPT", href: "/best-free-alternative-to-chatgpt", blurb: "Options for everyday tasks.", categories: ["ai-tools"] },
	{ title: "QR code for WiFi", href: "/qr-code-for-wifi", blurb: "Let guests join without typing a password.", categories: ["utilities"] },
	{ title: "QR code for UPI payment", href: "/qr-code-for-upi-payment", blurb: "A scannable code for any UPI ID.", categories: ["business"] },
];

/** Collections and guides relevant to a registry category key or slug. */
export function getCollectionsForCategory(category: string | undefined, limit = 4): CollectionLink[] {
	if (!category) return [];
	const normalise = (value: string) => value.replace(/-tools$/, "").replace(/^utility$/, "utilities").replace(/^social-media$/, "social").replace(/^file$/, "files");
	const key = normalise(category);
	return [...GUIDE_PAGES, ...TOOL_COLLECTIONS]
		.filter((link) => link.categories.some((c) => normalise(c) === key))
		.slice(0, limit);
}
