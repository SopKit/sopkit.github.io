/**
 * XML sitemaps: write them, and check them.
 *
 * Rules from https://www.sitemaps.org/protocol.html and
 * https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
 */

export const SITEMAP_NAMESPACE = "http://www.sitemaps.org/schemas/sitemap/0.9";
export const MAX_URLS = 50_000;
export const MAX_BYTES = 52_428_800;
export const FREQUENCIES = ["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"];

const bytes = (text: string) => new TextEncoder().encode(text).length;
const escapeXml = (text: string) => text.replace(/[&<>"']/g, (sign) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[sign] ?? sign);

/** W3C Datetime as the sitemap schema takes it: a date, or a date with a time and a time zone. */
export function isLastmod(value: string): boolean {
	const match = value.match(/^(\d{4}-\d{2}-\d{2})(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:0\d|1[0-4]):[0-5]\d))?$/);
	if (!match) return false;
	const date = new Date(`${match[1]}T00:00:00Z`);
	return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === match[1];
}
const isPriority = (value: string) => /^(?:0(?:\.\d+)?|\.\d+|1(?:\.0+)?)$/.test(value);

function readUrl(raw: string): URL {
	if (!/^https?:\/\/[^/\\]/i.test(raw) || !URL.canParse(raw)) throw new Error("is not a full address. Start it with https:// and the domain.");
	const url = new URL(raw);
	if (url.username || url.password) throw new Error("holds a user name or password. Remove them.");
	if (url.href.length >= 2048) throw new Error("is too long. An address must be shorter than 2,048 characters.");
	return url;
}

/* --------------------------------------------------------------- generator */

export interface SitemapOptions {
	/** Date for lines that carry none of their own. */
	lastmod: string;
	/** One of FREQUENCIES, or anything else to leave it out. */
	changefreq: string;
	priority: string;
}
export interface SitemapFile {
	name: string;
	xml: string;
	count: number;
}

const HEAD = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="${SITEMAP_NAMESPACE}">\n`;
const FOOT = "</urlset>\n";

export function buildSitemaps(input: string, { lastmod, changefreq, priority }: SitemapOptions): { files: SitemapFile[]; notes: string[] } {
	const everyDate = lastmod.trim();
	if (everyDate && !isLastmod(everyDate)) throw new Error("Write the date as 2026-03-15, or with a time and zone as 2026-03-15T09:30:00+05:30.");
	if (priority.trim() && !isPriority(priority.trim())) throw new Error("Priority goes from 0.0 to 1.0. Leave it empty if you are not sure: Google ignores it.");
	const extra = `${FREQUENCIES.includes(changefreq) ? `<changefreq>${changefreq}</changefreq>` : ""}${priority.trim() ? `<priority>${Number(priority)}</priority>` : ""}`;

	const seen = new Set<string>();
	const entries: string[] = [];
	let origin = "";
	let repeats = 0;
	let fragments = 0;
	for (const [index, raw] of input.split(/\r?\n/).entries()) {
		const line = raw.trim();
		if (!line) continue;
		const dated = line.match(/^(.+?)[\s,;|]+(\d{4}-\d{2}-\d{2}(?:T\S+)?)$/);
		const address = dated ? dated[1] : line;
		const date = dated ? dated[2] : everyDate;
		let url: URL;
		try {
			url = readUrl(address);
		} catch (error) {
			throw new Error(`Line ${index + 1}: "${address.slice(0, 80)}" ${(error as Error).message}`);
		}
		if (date && !isLastmod(date)) throw new Error(`Line ${index + 1}: "${date}" is not a valid date. Write it as 2026-03-15.`);
		if (url.hash) {
			url.hash = "";
			fragments++;
		}
		origin ||= url.origin;
		if (url.origin !== origin) throw new Error(`Line ${index + 1} belongs to ${url.origin}, but the first address belongs to ${origin}. A sitemap covers one protocol and domain, so make one for each.`);
		if (seen.has(url.href)) {
			repeats++;
			continue;
		}
		seen.add(url.href);
		entries.push(`  <url><loc>${escapeXml(url.href)}</loc>${date ? `<lastmod>${date}</lastmod>` : ""}${extra}</url>\n`);
	}
	if (!entries.length) throw new Error("Enter at least one page address.");

	const groups: string[][] = [[]];
	let size = bytes(HEAD + FOOT);
	for (const entry of entries) {
		const length = bytes(entry);
		if (groups[groups.length - 1].length === MAX_URLS || size + length > MAX_BYTES) {
			groups.push([]);
			size = bytes(HEAD + FOOT);
		}
		groups[groups.length - 1].push(entry);
		size += length;
	}
	const files = groups.map((group, index) => ({ name: groups.length === 1 ? "sitemap.xml" : `sitemap-${index + 1}.xml`, xml: HEAD + group.join("") + FOOT, count: group.length }));
	const notes: string[] = [];
	if (files.length > 1) {
		const rows = files.map((file) => `  <sitemap><loc>${escapeXml(`${origin}/${file.name}`)}</loc></sitemap>\n`).join("");
		files.unshift({ name: "sitemap-index.xml", xml: `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="${SITEMAP_NAMESPACE}">\n${rows}</sitemapindex>\n`, count: files.length });
		notes.push(`One sitemap holds at most 50,000 addresses, so the list was split. Upload every file to the root of ${origin} and submit only sitemap-index.xml.`);
	}
	notes.unshift(`${entries.length.toLocaleString("en-US")} ${entries.length === 1 ? "address" : "addresses"} written.`);
	if (repeats) notes.push(`${repeats.toLocaleString("en-US")} repeated ${repeats === 1 ? "address was" : "addresses were"} left out.`);
	if (fragments) notes.push(`The part after # was removed from ${fragments.toLocaleString("en-US")} ${fragments === 1 ? "address" : "addresses"}, because it does not name a separate page.`);
	if (extra) notes.push("Google ignores changefreq and priority.");
	if (everyDate && entries.length > 1) notes.push("Lines without a date all got the same last-modified date. Google uses these dates only when they are true for each page.");
	return { files, notes };
}

/* --------------------------------------------------------------- validator */

/** Works on a parsed document, so it runs with the browser's DOMParser or any other. */
export function checkSitemap(document: Document, source: string, today: string): string {
	const root = document.documentElement;
	const isIndex = root.localName === "sitemapindex";
	if (!isIndex && root.localName !== "urlset") {
		throw new Error(root.localName === "rss" || root.localName === "feed" ? "This is a news feed (RSS or Atom), not an XML sitemap. Google accepts such feeds too, but this page checks only sitemap files." : `The file starts with <${root.localName}>. A sitemap starts with <urlset> or <sitemapindex>.`);
	}
	const entryName = isIndex ? "sitemap" : "url";
	const order = isIndex ? ["loc", "lastmod"] : ["loc", "lastmod", "changefreq", "priority"];
	const fix: string[] = [];
	const check: string[] = [];
	const children = (node: Element) => Array.from(node.childNodes).filter((child): child is Element => child.nodeType === 1);

	if (root.namespaceURI !== SITEMAP_NAMESPACE) fix.push(`The first tag needs xmlns="${SITEMAP_NAMESPACE}", written exactly like that, with http.${root.namespaceURI ? ` It has "${root.namespaceURI}".` : ""}`);
	const encoding = source.match(/^\s*<\?xml[^>]*encoding=["']([^"']+)/i)?.[1];
	if (encoding && !/^utf-?8$/i.test(encoding)) fix.push(`The file says its encoding is ${encoding}. A sitemap must be UTF-8.`);
	const size = bytes(source);
	if (size > MAX_BYTES) fix.push("The file is larger than 50 MB (52,428,800 bytes) uncompressed. Split it.");

	const entries = children(root);
	if (!entries.length) fix.push(`There is no <${entryName}> in the file.`);
	if (entries.length > MAX_URLS) fix.push(`There are ${entries.length.toLocaleString("en-US")} entries. The limit is 50,000 for one file.`);
	const seen = new Map<string, number>();
	const dates = new Map<string, number>();
	let origin = "";
	let dated = 0;
	let outOfOrder = 0;
	let extensions = 0;
	entries.forEach((entry, index) => {
		const name = `Entry ${index + 1}`;
		if (entry.localName !== entryName) {
			fix.push(`${name} is <${entry.nodeName}>. Only <${entryName}> belongs here.`);
			return;
		}
		let last = -1;
		let sorted = true;
		const found = new Map<string, number>();
		for (const child of children(entry)) {
			if (child.namespaceURI !== root.namespaceURI) {
				extensions++;
				continue;
			}
			const step = order.indexOf(child.localName);
			if (step < 0) {
				fix.push(`${name}: <${child.localName}> is not part of a sitemap${isIndex && ["changefreq", "priority"].includes(child.localName) ? " index" : ""}.`);
				continue;
			}
			found.set(child.localName, (found.get(child.localName) ?? 0) + 1);
			if (step < last) sorted = false;
			last = step;
			const value = (child.textContent ?? "").trim();
			if (child.localName === "lastmod") {
				if (!isLastmod(value)) fix.push(`${name}: lastmod "${value}" is not a W3C date. Write 2026-03-15, or a time with a zone such as 2026-03-15T09:30:00Z.`);
				else {
					dated++;
					dates.set(value, (dates.get(value) ?? 0) + 1);
					if (value.slice(0, 10) > today) check.push(`${name}: lastmod ${value} is in the future.`);
				}
			} else if (child.localName === "changefreq" && !FREQUENCIES.includes(value)) fix.push(`${name}: changefreq "${value}" is not allowed. Use ${FREQUENCIES.join(", ")}, or remove it.`);
			else if (child.localName === "priority" && !isPriority(value)) fix.push(`${name}: priority "${value}" must be between 0.0 and 1.0.`);
			else if (child.localName === "loc") {
				try {
					const url = readUrl(value);
					origin ||= url.origin;
					if (url.origin !== origin) fix.push(`${name}: ${url.origin} differs from the first entry, ${origin}. Keep one protocol and domain in a file.`);
					if (url.hash) check.push(`${name}: the address has a # part, which does not name a separate page.`);
					if (/[^\x21-\x7e]/.test(value)) check.push(`${name}: the address has letters or spaces that should be percent-encoded: ${url.href}`);
					const first = seen.get(url.href);
					if (first) check.push(`${name} repeats the address of entry ${first}.`);
					else seen.set(url.href, index + 1);
				} catch (error) {
					fix.push(`${name}: "${value.slice(0, 80)}" ${(error as Error).message}`);
				}
			}
		}
		if (!found.has("loc")) fix.push(`${name} has no <loc>.`);
		for (const [tag, count] of found) if (count > 1) fix.push(`${name} has ${count} <${tag}> tags. One is allowed.`);
		if (!sorted) outOfOrder++;
	});
	if (outOfOrder) check.push(`${outOfOrder.toLocaleString("en-US")} ${outOfOrder === 1 ? "entry has its" : "entries have their"} tags in another order than the schema: ${order.join(", ")}. Strict validators object to this.`);
	const [common] = dates;
	if (common && dates.size === 1 && dated >= 5 && !isIndex) check.push(`All ${dated.toLocaleString("en-US")} lastmod dates are ${common[0]}. Google trusts the dates only when they match real changes.`);

	const limit = (items: string[]) => (items.length > 100 ? [...items.slice(0, 100).map((item) => `- ${item}`), `- and ${(items.length - 100).toLocaleString("en-US")} more`] : items.map((item) => `- ${item}`));
	const kind = isIndex ? "sitemap index" : "URL sitemap";
	const facts = [`${entries.length.toLocaleString("en-US")} ${entries.length === 1 ? "entry" : "entries"} (limit 50,000)`, `${size < 1048576 ? `${(size / 1024).toFixed(1)} KB` : `${(size / 1048576).toFixed(1)} MB`} (limit 50 MB)`, `${dated.toLocaleString("en-US")} with lastmod`];
	if (extensions) facts.push(`${extensions.toLocaleString("en-US")} extension ${extensions === 1 ? "tag" : "tags"} such as image or hreflang, not checked`);
	return [
		fix.length ? `NOT VALID: this ${kind} has ${fix.length.toLocaleString("en-US")} ${fix.length === 1 ? "problem" : "problems"} to fix.` : `VALID ${kind}.`,
		"",
		...facts.map((fact) => `- ${fact}`),
		...(fix.length ? ["", "To fix", ...limit(fix)] : []),
		...(check.length ? ["", "Worth checking", ...limit(check)] : []),
	].join("\n");
}
