// Checks for the meta tag checker. The facts come from the page inspector
// (a live address) or from pasted HTML; the rules are the same for both.

import { arialWidth, DESCRIPTION_LIMIT, DESCRIPTION_SIZE, TITLE_LIMIT, TITLE_SIZE } from "./text-width";

export interface PageFacts {
	source: "live" | "paste";
	/** What the visitor typed. May be empty in paste mode. */
	url: string;
	finalUrl?: string;
	status?: number;
	elapsedMs?: number;
	redirects?: { url: string; status: number }[];
	title: string;
	description: string;
	canonical: string;
	robots: string;
	ogTitle: string;
	ogDescription: string;
	ogImage: string;
	twitterCard: string;
	h1Count: number;
	h2Count: number;
	imageCount: number;
	imgsWithAlt: number;
	/** Only known from pasted HTML: images with alt="" are marked decorative on purpose. */
	imgsDecorative?: number;
	wordCount: number;
	viewport?: string;
	lang?: string;
	charset?: string;
	titleCount?: number;
	descriptionCount?: number;
	canonicalCount?: number;
	jsonLdTypes?: string[];
	jsonLdErrors?: number;
	hreflang?: number;
}

export type Level = "fix" | "look" | "ok";
export interface Finding {
	level: Level;
	name: string;
	value: string;
	note: string;
}

const px = (width: number) => `${Math.round(width)} px`;

/** Compare addresses the way a canonical check needs: host case and a missing "/" after the host do not matter. */
function sameAddress(a: string, b: string): boolean {
	try {
		return new URL(a).href === new URL(b).href;
	} catch {
		return false;
	}
}

export function checkPage(facts: PageFacts): Finding[] {
	const findings: Finding[] = [];
	const add = (level: Level, name: string, value: string, note = "") => findings.push({ level, name, value, note });
	const address = facts.finalUrl || facts.url;

	if (facts.status !== undefined) {
		const ok = facts.status >= 200 && facts.status < 300;
		add(ok ? "ok" : "fix", "Response", `HTTP ${facts.status}`, ok ? "" : "The page did not load normally, so the tags below may belong to an error page.");
	}
	if (facts.redirects && facts.redirects.length > 1) {
		const hops = facts.redirects.length - 1;
		add(hops > 1 ? "look" : "ok", "Redirects", facts.redirects.map((hop) => `${hop.status} ${hop.url}`).join("\n"), hops > 1 ? `${hops} redirects in a row. Point the first address straight at the last one.` : "One redirect. The tags are those of the last address.");
	}

	const noindex = /\b(noindex|none)\b/i.test(facts.robots);
	add(noindex ? "fix" : "ok", "Robots", facts.robots || "Not set", noindex ? "This tag tells search engines to leave the page out of results. Remove it if you want the page found." : facts.robots ? "" : "No tag means the page may be indexed and its links followed.");

	const title = facts.title.trim();
	const titleWidth = arialWidth(title, TITLE_SIZE);
	if (!title) add("fix", "Title", "Missing", "Google then builds a title from headings and other text on the page.");
	else {
		const wide = titleWidth > TITLE_LIMIT;
		add(wide ? "look" : "ok", "Title", title, `${[...title].length} characters, about ${px(titleWidth)} wide on a desktop result.${wide ? ` Titles over about ${TITLE_LIMIT} px are likely to be cut, so put the important words first.` : ""}`);
	}
	if (facts.titleCount !== undefined && facts.titleCount > 1) add("fix", "Title count", `${facts.titleCount} <title> elements`, "Keep one. The checker shows the first.");

	const description = facts.description.trim();
	const descriptionWidth = arialWidth(description, DESCRIPTION_SIZE);
	if (!description) add("look", "Meta description", "Missing", "Google will take a snippet from the page text. It often does that even when a description exists.");
	else {
		const wide = descriptionWidth > DESCRIPTION_LIMIT;
		add(wide ? "look" : "ok", "Meta description", description, `${[...description].length} characters, about ${px(descriptionWidth)} on desktop.${wide ? ` Over about ${DESCRIPTION_LIMIT} px the end is likely to be cut.` : ""}`);
	}
	if (facts.descriptionCount !== undefined && facts.descriptionCount > 1) add("look", "Description count", `${facts.descriptionCount} meta descriptions`, "Keep one. Two plugins that each add a description are the usual cause.");

	const canonical = facts.canonical.trim();
	if (!canonical) add("look", "Canonical", "Missing", "Useful when the same page opens at more than one address, such as with tracking parameters.");
	else if (!/^https?:\/\//i.test(canonical)) add("look", "Canonical", canonical, "This is a relative address. Google recommends a full address here.");
	else if (address && !sameAddress(canonical, address)) add("look", "Canonical", canonical, `Different from the address that was checked (${address}). Correct for a duplicate; a mistake if this is the page you want in search.`);
	else add("ok", "Canonical", canonical, address ? "Points to this same address." : "");
	if (facts.canonicalCount !== undefined && facts.canonicalCount > 1) add("fix", "Canonical count", `${facts.canonicalCount} canonical links`, "Keep one, so the pages do not contradict each other.");

	const social: [string, string, string][] = [
		["og:title", facts.ogTitle, "Social sites guess a title without it."],
		["og:description", facts.ogDescription, "Social sites guess a description without it."],
		["og:image", facts.ogImage, "Shared links may have no picture, or the wrong one."],
		["twitter:card", facts.twitterCard, "X lists this tag as required for its cards."],
	];
	for (const [name, value, note] of social) {
		if (!value.trim()) add("look", name, "Missing", note);
		else if (name === "og:image" && !/^https?:\/\//i.test(value.trim())) add("fix", name, value, "Write the full address, starting with https://. A relative path does not work here.");
		else add("ok", name, value);
	}

	add(facts.h1Count === 0 ? "look" : "ok", "H1 headings", String(facts.h1Count), facts.h1Count === 0 ? "No main heading in the HTML. If you can see one, it may be a picture, a styled <div> or added by JavaScript." : facts.h1Count > 1 ? "More than one is allowed. Check that each is really a main heading." : "");
	add("ok", "H2 headings", String(facts.h2Count));
	if (facts.imageCount === 0) add("ok", "Image alt text", "No <img> elements in the HTML");
	else {
		const decorative = facts.imgsDecorative ?? 0;
		const without = facts.imageCount - facts.imgsWithAlt - decorative;
		const empty = facts.imgsDecorative === undefined;
		add(
			without > 0 ? "look" : "ok",
			"Image alt text",
			`${facts.imgsWithAlt} of ${facts.imageCount} images have alt text${decorative ? `, ${decorative} marked decorative` : ""}`,
			without > 0 ? (empty ? `${without} ${without === 1 ? "has" : "have"} no alt text or an empty one. Empty is right for decoration only.` : `${without} ${without === 1 ? "has" : "have"} no alt attribute at all. Describe the picture, or write alt="" if it is only decoration.`) : "",
		);
	}
	add("ok", "Words in the HTML", String(facts.wordCount), facts.wordCount < 50 ? "Very little text arrives in the HTML. If the page looks full in a browser, its text is added by JavaScript." : "For information. Google says there is no target word count.");

	if (facts.viewport !== undefined) add(facts.viewport ? "ok" : "fix", "Viewport", facts.viewport || "Missing", facts.viewport ? "" : "Phones will show the page at desktop width.");
	if (facts.charset !== undefined) {
		const utf8 = /utf-?8/i.test(facts.charset);
		add(utf8 ? "ok" : "look", "Character set", facts.charset || "Not declared in the HTML", utf8 ? "" : "Use <meta charset=\"utf-8\"> unless the server sends it in the Content-Type header.");
	}
	if (facts.lang !== undefined) add(facts.lang ? "ok" : "look", "Page language", facts.lang || "No lang attribute", facts.lang ? "" : "Screen readers use it to choose a voice. Google works out the language from the text itself.");
	if (facts.jsonLdTypes !== undefined) {
		const broken = facts.jsonLdErrors ?? 0;
		if (broken) add("fix", "JSON-LD", `${broken} ${broken === 1 ? "block is" : "blocks are"} not valid JSON`, "Search engines ignore a block they cannot parse.");
		add("ok", "Structured data", facts.jsonLdTypes.length ? facts.jsonLdTypes.join(", ") : "No JSON-LD found", facts.jsonLdTypes.length ? "" : "Optional. It only matters for result types such as products, recipes and breadcrumbs.");
	}
	if (facts.hreflang) add("ok", "hreflang links", String(facts.hreflang));
	return findings;
}

export const countLevels = (findings: Finding[]) => ({
	fix: findings.filter((finding) => finding.level === "fix").length,
	look: findings.filter((finding) => finding.level === "look").length,
	ok: findings.filter((finding) => finding.level === "ok").length,
});

const LEVEL_NAMES: Record<Level, string> = { fix: "Fix", look: "Look at", ok: "Fine" };

export function reportText(findings: Finding[], address: string, markdown: boolean): string {
	const counts = countLevels(findings);
	const flat = (value: string) => value.replace(/\s*\n\s*/g, " > ");
	const summary = `${counts.fix} to fix, ${counts.look} to look at, ${counts.ok} fine`;
	if (!markdown) return [`Meta tags: ${address}`, summary, "", ...findings.map((item) => `[${LEVEL_NAMES[item.level]}] ${item.name}: ${flat(item.value)}${item.note ? ` (${item.note})` : ""}`)].join("\n");
	const cell = (value: string) => flat(value).replace(/\|/g, "\\|");
	return [`# Meta tags: ${address}`, "", summary, "", "| Tag | Result | Value | Note |", "| --- | --- | --- | --- |", ...findings.map((item) => `| ${item.name} | ${LEVEL_NAMES[item.level]} | ${cell(item.value)} | ${cell(item.note)} |`)].join("\n");
}

/** Turn "example.com/page" into a full address. Null when it cannot be one. */
export function normaliseAddress(input: string): string | null {
	const value = input.trim();
	if (!value || /\s/.test(value)) return null;
	const scheme = value.match(/^([a-z][a-z0-9+.-]*):\/\//i)?.[1]?.toLowerCase();
	if (scheme && scheme !== "http" && scheme !== "https") return null;
	try {
		const url = new URL(scheme ? value : `https://${value.replace(/^\/+/, "")}`);
		return url.hostname.includes(".") || url.hostname.startsWith("[") ? url.href : null;
	} catch {
		return null;
	}
}
