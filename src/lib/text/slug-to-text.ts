/** Turns URL slugs, or whole URLs, back into readable titles, one per line. */

export type SlugCase = "title" | "sentence" | "upper" | "lower";

const SMALL_WORDS = new Set("a an and as at but by for from if in nor of on or per the to via vs with".split(" "));
const FILE_ENDING = /\.(?:html?|php|aspx?|jsp|md|mdx)$/i;

/** The last path segment of a URL or path, decoded and without a page file ending. */
export function slugPart(line: string): string {
	let slug = line.trim();
	const isUrl = /^(?:[a-z][a-z\d+.-]*:\/\/|www\.)/i.test(slug);
	if (isUrl || slug.includes("/")) {
		const path = slug
			.replace(/[?#].*$/, "")
			.replace(/^[a-z][a-z\d+.-]*:\/\//i, "")
			.split("/")
			.filter(Boolean);
		// A bare domain has no slug to read, so its host name is all there is.
		slug = path[path.length - 1] ?? "";
		if (isUrl && path.length === 1) return slug.replace(/^www\./i, "");
	}
	try {
		slug = decodeURIComponent(slug);
	} catch {
		// A lone % sign: keep the text as typed.
	}
	return slug.replace(FILE_ENDING, "");
}

const capital = (word: string) => {
	const [first = "", ...rest] = Array.from(word);
	return first.toUpperCase() + rest.join("");
};

export function slugToText(line: string, style: SlugCase, smallWords = false): string {
	const words = slugPart(line).replace(/[-_\s]+/g, " ").trim().split(" ").filter(Boolean);
	if (style === "upper") return words.join(" ").toUpperCase();
	const lower = words.map((word) => word.toLowerCase());
	if (style === "lower") return lower.join(" ");
	if (style === "sentence") return capital(lower.join(" "));
	return lower
		.map((word, index) =>
			smallWords && index > 0 && index < lower.length - 1 && SMALL_WORDS.has(word) ? word : capital(word),
		)
		.join(" ");
}

export function convertSlugs(text: string, style: SlugCase, smallWords = false): string {
	return text
		.split(/\r\n|[\n\r]/)
		.map((line) => (line.trim() ? slugToText(line, style, smallWords) : ""))
		.join("\n")
		.replace(/\n+$/, "");
}
