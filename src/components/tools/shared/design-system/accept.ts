/**
 * Plain-language names for a file input's `accept` list, and the matching rule
 * a browser's file picker applies. A folder picker ignores `accept`, so tools
 * that take folders have to filter the files themselves.
 */

/** Three common formats per wildcard, in the order visitors look for them. */
const WILDCARDS: Record<string, string[]> = {
	"image/*": ["PNG", "JPG", "WebP"],
	"audio/*": ["MP3", "WAV", "M4A"],
	"video/*": ["MP4", "WebM", "MOV"],
	"text/*": ["TXT"],
	"font/*": ["TTF", "OTF", "WOFF2"],
};

/** Extensions whose usual spelling is not just upper case, or that share a name. */
const EXTENSIONS: Record<string, string> = {
	jpeg: "JPG",
	webp: "WebP",
	webm: "WebM",
	tif: "TIFF",
	heif: "HEIC",
	heics: "HEIC",
	heifs: "HEIC",
	md: "Markdown",
	markdown: "Markdown",
	htm: "HTML",
	yml: "YAML",
	docx: "Word (DOCX)",
	xlsx: "Excel (XLSX)",
	pptx: "PowerPoint (PPTX)",
	sqlite: "SQLite",
	sqlite3: "SQLite",
	vcard: "vCard",
	vcf: "vCard",
	ics: "iCalendar (ICS)",
	ical: "iCalendar (ICS)",
	epub: "EPUB",
	opus: "Opus",
};

/** MIME types whose subtype does not read as a format name. */
const MIME_TYPES: Record<string, string> = {
	"image/jpeg": "JPG",
	"image/svg+xml": "SVG",
	"image/x-icon": "ICO",
	"image/vnd.microsoft.icon": "ICO",
	"audio/mpeg": "MP3",
	"video/quicktime": "MOV",
	"video/x-matroska": "MKV",
	"text/plain": "TXT",
	"text/markdown": "Markdown",
	"text/tab-separated-values": "TSV",
	"text/vcard": "vCard",
	"text/x-vcard": "vCard",
	"text/calendar": "iCalendar (ICS)",
	"text/javascript": "JS",
	"application/javascript": "JS",
};

function tokensOf(accept: string | undefined | null): string[] {
	return (accept ?? "")
		.split(",")
		.map((token) => token.trim().toLowerCase())
		.filter(Boolean);
}

function nameOf(token: string): string | undefined {
	if (token.startsWith(".")) {
		const extension = token.slice(1);
		return EXTENSIONS[extension] ?? extension.toUpperCase();
	}
	if (MIME_TYPES[token]) return MIME_TYPES[token];
	const subtype = token.split("/")[1] ?? "";
	// "vnd.google-earth.kml+xml" and friends always come with an extension that says it better.
	return /^[a-z0-9]{2,5}$/.test(subtype) ? (EXTENSIONS[subtype] ?? subtype.toUpperCase()) : undefined;
}

/**
 * "PNG, JPG, WebP, SVG and more" for `image/*,.svg,.ico,.heic`; "PDF" for
 * `.pdf,application/pdf`. Names at most `limit` formats. An empty list means
 * the tool takes any file.
 */
export function describeAccept(accept: string | undefined | null, limit = 4): string {
	const tokens = tokensOf(accept);
	if (tokens.length === 0 || tokens.includes("*/*") || tokens.includes("*")) return "Any file type";

	const wildcards = tokens.filter((token) => WILDCARDS[token]);
	// Two wildcards (audio and video) share the space, so both kinds are named.
	const perWildcard = wildcards.length > 1 ? Math.max(1, Math.floor(limit / wildcards.length)) : limit;
	const names = new Set<string>();
	for (const token of wildcards) {
		for (const name of WILDCARDS[token].slice(0, perWildcard)) names.add(name);
	}
	for (const token of tokens) {
		const name = WILDCARDS[token] ? undefined : nameOf(token);
		if (name) names.add(name);
	}

	const all = [...names];
	if (all.length === 0) return "Any file type";
	const shown = all.slice(0, limit);
	const hasMore = wildcards.length > 0 || all.length > shown.length;
	if (hasMore) return `${shown.join(", ")} and more`;
	if (shown.length === 1) return shown[0];
	return `${shown.slice(0, -1).join(", ")} or ${shown[shown.length - 1]}`;
}

/** Whether a file passes an `accept` list by extension or MIME type. */
export function matchesAccept(file: { name: string; type: string }, accept: string | undefined | null): boolean {
	const tokens = tokensOf(accept);
	if (tokens.length === 0) return true;
	const name = file.name.toLowerCase();
	const type = file.type.toLowerCase();
	return tokens.some((token) => {
		if (token === "*" || token === "*/*") return true;
		if (token.startsWith(".")) return name.endsWith(token);
		if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
		return type === token;
	});
}
