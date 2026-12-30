/** Names for files that our server sends: read from the answer, and made safe for saving. */

const MOST_BYTES = 200;
const bytesOf = (text: string) => new TextEncoder().encode(text).length;

// The TypeScript library of this project predates Intl.Segmenter.
type SegmenterClass = new () => { segment(text: string): Iterable<{ segment: string }> };

/** Whole characters as a reader sees them, so that a cut leaves no letter without its vowel sign. */
function lettersOf(text: string): string[] {
	const { Segmenter } = Intl as unknown as { Segmenter?: SegmenterClass };
	return Segmenter ? Array.from(new Segmenter().segment(text), (part) => part.segment) : Array.from(text);
}

/** Name and ending of `video.mp4` as `["video", ".mp4"]`. A long or spaced "ending" is part of the title. */
function splitEnding(name: string): [string, string] {
	const at = /\.[A-Za-z0-9]{1,8}$/.exec(name)?.index ?? 0;
	return at > 0 ? [name.slice(0, at), name.slice(at)] : [name, ""];
}

/**
 * A name that Windows, macOS, Linux and phones accept. It has at most 200 bytes, because file systems
 * stop at 255 bytes and one Hindi letter takes three.
 */
export function cleanFileName(raw: string, fallback = "download"): string {
	const clean = raw
		// Marks that turn the reading direction can make "exe.mp4" out of "4pm.exe".
		.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "")
		// eslint-disable-next-line no-control-regex
		.replace(/[\u0000-\u001f\u007f-\u009f<>:"/\\|?*\ufffd]|\p{Cs}/gu, " ")
		.replace(/\s+/g, " ")
		.replace(/^[. ]+|[. ]+$/g, "")
		.replace(/ (?=\.[A-Za-z0-9]{1,8}$)/, "");
	if (!clean) return fallback;
	const [title, ending] = splitEnding(clean);
	// Windows keeps these names for devices, whatever ending they have.
	const safe = /^(?:con|prn|aux|nul|com\d|lpt\d)$/i.test(title) ? `${title}_` : title;
	if (bytesOf(safe + ending) <= MOST_BYTES) return safe + ending;
	let short = "";
	for (const letter of lettersOf(safe)) {
		if (bytesOf(short + letter + ending) > MOST_BYTES) break;
		short += letter;
	}
	return short.trimEnd() + ending;
}

function decodeExtended(value: string): string | null {
	const [charset, , encoded] = value.split("'");
	if (encoded === undefined || charset.toLowerCase() !== "utf-8") return null;
	try {
		return decodeURIComponent(encoded);
	} catch {
		return null;
	}
}

/**
 * The file name in a Content-Disposition header, cleaned, or null when there is none. `filename*` wins
 * over `filename`, as in browsers: the server uses it for letters outside ASCII.
 */
export function fileNameFrom(disposition: string | null): string | null {
	let plain: string | null = null;
	let extended: string | null = null;
	// Reads one parameter after the other, so that text inside quotes is never taken for a parameter.
	for (const [, key, quoted, bare] of (disposition ?? "").matchAll(/;\s*([\w!#$%&'*+.^`|~-]+)\s*=\s*(?:"((?:\\.|[^"\\])*)"|([^;\s]*))/g)) {
		const value = quoted === undefined ? bare : quoted.replace(/\\(.)/g, "$1");
		if (key.toLowerCase() === "filename") plain ??= value;
		if (key.toLowerCase() === "filename*") extended ??= decodeExtended(value);
	}
	return cleanFileName(extended || plain || "", "") || null;
}

/** The visitor's title with the ending of the file that the server made. */
export function fileNameFor(title: string, serverName: string | null, usualEnding: string): string {
	const ending = splitEnding(serverName ?? "")[1] || `.${usualEnding}`;
	return cleanFileName(`${title.trim() || "sopkit-media"}${ending}`);
}
