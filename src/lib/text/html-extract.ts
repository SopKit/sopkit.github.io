/** Lists links, pictures and page data of an HTML document. Works on a parsed document that never loads anything. */

export interface HtmlItem {
	value: string;
	/** Kind of the entry, such as "img" or "og:title". */
	kind: string;
	detail: string;
	group: "other" | "same" | "contact" | "";
}

const clean = (text: string | null | undefined) => (text ?? "").replace(/\s+/g, " ").trim();

function baseOf(document: Document, given: string): URL | null {
	const own = document.querySelector("base[href]")?.getAttribute("href") ?? "";
	try {
		const page = given.trim() ? new URL(/^[a-z][a-z0-9+.-]*:/i.test(given.trim()) ? given.trim() : `https://${given.trim()}`) : undefined;
		return own ? new URL(own, page) : (page ?? null);
	} catch {
		return null;
	}
}

function resolve(value: string, base: URL | null): string {
	const address = value.trim();
	if (!base || /^(?:data|blob|javascript|mailto|tel|sms):/i.test(address)) return address;
	try {
		return new URL(address, base).href;
	} catch {
		return address;
	}
}

export function htmlLinks(document: Document, pageUrl: string): HtmlItem[] {
	const base = baseOf(document, pageUrl);
	return Array.from(document.querySelectorAll("a[href], area[href]"), (link) => {
		const value = resolve(link.getAttribute("href") ?? "", base);
		const image = link.querySelector("img[alt]");
		const text = clean(link.textContent) || clean(link.getAttribute("aria-label")) || (image ? `picture: ${clean(image.getAttribute("alt"))}` : "") || clean(link.getAttribute("alt")) || "no text";
		const rel = clean(link.getAttribute("rel"));
		const target = clean(link.getAttribute("target"));
		let group: HtmlItem["group"] = "same";
		if (/^(?:mailto|tel|sms|whatsapp):/i.test(value)) group = "contact";
		else if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(value)) {
			try {
				group = base && new URL(value, base).hostname.replace(/^www\./, "") === base.hostname.replace(/^www\./, "") ? "same" : "other";
			} catch {
				group = "other";
			}
		}
		return { value, kind: "link", detail: [text, rel && `rel: ${rel}`, target && `target: ${target}`].filter(Boolean).join(", "), group };
	}).filter((item) => item.value);
}

/** Addresses in srcset can hold commas themselves, as in data: addresses, so a plain split at commas is wrong. */
export function readSrcset(srcset: string): { url: string; size: string }[] {
	const found: { url: string; size: string }[] = [];
	const pattern = /[\s,]*([^\s,]\S*[^\s,]|[^\s,])(?:\s+([\d.]+[wxh](?:\s+[\d.]+h)?))?\s*(?:,|$)/g;
	for (const match of srcset.matchAll(pattern)) found.push({ url: match[1], size: match[2] ?? "" });
	return found;
}

export function htmlImages(document: Document, pageUrl: string): HtmlItem[] {
	const base = baseOf(document, pageUrl);
	const found: HtmlItem[] = [];
	const add = (value: string | null | undefined, kind: string, detail: string) => {
		if (value?.trim()) found.push({ value: resolve(value, base), kind, detail, group: "" });
	};
	for (const node of document.querySelectorAll("img, source[srcset], picture source, svg image, video[poster], input[type=image], meta, link[rel], [style]")) {
		const tag = node.tagName.toLowerCase();
		if (tag === "img" || tag === "input") {
			const alt = node.getAttribute("alt");
			const size = node.getAttribute("width") && node.getAttribute("height") ? `, ${node.getAttribute("width")} × ${node.getAttribute("height")}` : "";
			const about = (alt === null ? "no alt text" : alt.trim() ? `alt: ${clean(alt)}` : "empty alt text (decoration)") + size;
			add(node.getAttribute("src"), "img", about);
			for (const name of ["data-src", "data-lazy-src", "data-original", "data-srcset"]) {
				const later = node.getAttribute(name);
				if (later && name.endsWith("srcset")) for (const { url, size: width } of readSrcset(later)) add(url, name, width || about);
				else add(later, name, `loaded later, ${about}`);
			}
		}
		if (tag === "img" || tag === "source") for (const { url, size } of readSrcset(node.getAttribute("srcset") ?? "")) add(url, "srcset", [size, clean(node.getAttribute("type"))].filter(Boolean).join(", "));
		if (tag === "image") add(node.getAttribute("href") ?? node.getAttribute("xlink:href"), "svg image", "");
		if (tag === "video") add(node.getAttribute("poster"), "video poster", "");
		if (tag === "meta") {
			const name = (node.getAttribute("property") ?? node.getAttribute("name") ?? "").toLowerCase();
			if (/^(?:og:image(?::url|:secure_url)?|twitter:image(?::src)?)$/.test(name)) add(node.getAttribute("content"), name, "shown when the page is shared");
		}
		if (tag === "link" && /\b(?:icon|apple-touch-icon|image_src)\b/i.test(node.getAttribute("rel") ?? "")) add(node.getAttribute("href"), clean(node.getAttribute("rel")), clean(node.getAttribute("sizes")));
		for (const match of (node.getAttribute("style") ?? "").matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"'\s]+))\s*\)/gi)) add(match[1] ?? match[2] ?? match[3], "background", `inline style of <${tag}>`);
	}
	return found;
}

export function htmlMeta(document: Document, source: string): HtmlItem[] {
	const found: HtmlItem[] = [];
	const add = (kind: string, value: string | null | undefined, detail = "") => {
		if (value?.trim()) found.push({ value: clean(value), kind, detail, group: "" });
	};
	const length = (text: string | null | undefined) => (text?.trim() ? ((count) => `${count} character${count === 1 ? "" : "s"}`)(Array.from(clean(text)).length) : "");
	const meta = (name: string) => document.querySelector(`meta[name="${name}" i]`)?.getAttribute("content");
	const title = document.querySelector("head > title, title")?.textContent;
	add("title", title, length(title));
	add("description", meta("description"), length(meta("description")));
	add("canonical", document.querySelector('link[rel="canonical" i]')?.getAttribute("href"));
	add("robots", meta("robots"));
	if (/<html\b[^>]*\blang\s*=/i.test(source)) add("language", document.documentElement.getAttribute("lang"));
	add("charset", document.querySelector("meta[charset]")?.getAttribute("charset"));
	add("viewport", meta("viewport"));
	add("author", meta("author"));
	add("keywords", meta("keywords"), "not used by Google");
	add("theme-color", meta("theme-color"));
	add("generator", meta("generator"));
	for (const link of document.querySelectorAll('link[rel~="icon" i], link[rel="apple-touch-icon" i], link[rel="manifest" i]')) add(clean(link.getAttribute("rel")), link.getAttribute("href"), clean(link.getAttribute("sizes")));
	for (const link of document.querySelectorAll('link[rel="alternate" i][hreflang]')) add(`hreflang ${link.getAttribute("hreflang")}`, link.getAttribute("href"));
	for (const link of document.querySelectorAll('link[rel="alternate" i][type*="xml" i]')) add("feed", link.getAttribute("href"), clean(link.getAttribute("title")));
	for (const node of document.querySelectorAll("meta[property], meta[name]")) {
		const name = node.getAttribute("property") ?? node.getAttribute("name") ?? "";
		if (/^(?:og|article|product|book|profile|video|music|fb|twitter):/i.test(name)) add(name, node.getAttribute("content"), /title|description/i.test(name) ? length(node.getAttribute("content")) : "");
	}
	for (const script of document.querySelectorAll('script[type="application/ld+json" i]')) {
		try {
			const types = new Set<string>();
			const collect = (value: unknown) => {
				if (Array.isArray(value)) value.forEach(collect);
				else if (value && typeof value === "object") {
					const type = (value as Record<string, unknown>)["@type"];
					if (type) types.add([type].flat().join(" + "));
					collect((value as Record<string, unknown>)["@graph"]);
				}
			};
			collect(JSON.parse(script.textContent ?? ""));
			add("structured data", [...types].join(", ") || "JSON-LD without a type");
		} catch {
			add("structured data", "JSON-LD that is not valid JSON", "search engines will skip it");
		}
	}
	for (const heading of document.querySelectorAll("h1, h2, h3")) add(heading.tagName.toLowerCase(), clean(heading.textContent) || clean(heading.querySelector("img")?.getAttribute("alt")));
	return found;
}

/** What search engines and social networks expect but the page does not have. */
export function missingMeta(items: HtmlItem[]): string[] {
	const has = (kind: string) => items.some((item) => item.kind.toLowerCase() === kind);
	const missing = [["title", "title"], ["description", "meta description"], ["canonical", "canonical link"], ["language", "lang attribute"], ["viewport", "viewport"], ["og:title", "og:title"], ["og:image", "og:image"], ["h1", "h1 heading"]].filter(([kind]) => !has(kind)).map(([, name]) => name);
	const notes = missing.length ? [`Not found: ${missing.join(", ")}.`] : [];
	const titles = items.filter((item) => item.kind === "h1").length;
	if (titles > 1) notes.push(`The page has ${titles} h1 headings.`);
	return notes;
}
