/**
 * Text length the way different systems measure it. Pure functions.
 *
 * X: https://docs.x.com/fundamentals/counting-characters and the twitter-text
 *    v3 configuration (280 weighted characters, links 23, each emoji 2).
 * SMS: 3GPP TS 23.038 alphabet, mapped to Unicode in
 *    https://www.unicode.org/Public/MAPPINGS/ETSI/GSM0338.TXT.
 */

interface GraphemeSegmenter {
	segment(input: string): Iterable<{ segment: string }>;
}

let graphemes: GraphemeSegmenter | null | undefined;

function graphemeSegmenter(): GraphemeSegmenter | null {
	if (graphemes === undefined) {
		const Segmenter = (Intl as unknown as { Segmenter?: new (locale?: string, options?: object) => GraphemeSegmenter }).Segmenter;
		graphemes = Segmenter ? new Segmenter(undefined, { granularity: "grapheme" }) : null;
	}
	return graphemes;
}

/** Characters as a reader sees them: a family emoji is one, é is one. Windows line breaks count once. */
export function splitGraphemes(text: string): string[] {
	const segmenter = graphemeSegmenter();
	return segmenter ? Array.from(segmenter.segment(text), (part) => part.segment) : Array.from(text);
}

export interface LengthCounts {
	/** Characters as a reader sees them, line breaks included. */
	visible: number;
	visibleNoSpaces: number;
	letters: number;
	codePoints: number;
	/** What JavaScript's length, HTML maxlength and Java count. */
	utf16: number;
	/** Bytes when saved or sent as UTF-8. */
	utf8: number;
	lines: number;
}

export function countLengths(text: string): LengthCounts {
	const visible = splitGraphemes(text);
	return {
		visible: visible.length,
		visibleNoSpaces: visible.filter((part) => part.trim() !== "").length,
		letters: visible.filter((part) => /\p{L}/u.test(part)).length,
		codePoints: Array.from(text).length,
		utf16: text.length,
		utf8: new TextEncoder().encode(text).length,
		lines: text === "" ? 0 : text.split("\n").length,
	};
}

/* ---------------------------------------------------------------------- X */

export const X_LIMIT = 280;
const X_LINK_LENGTH = 23;

const EMOJI =
	/[#*0-9]\uFE0F?\u20E3|\p{RI}\p{RI}|\u{1F3F4}[\u{E0020}-\u{E007E}]+\u{E007F}|(?:\p{Emoji_Presentation}|\p{Emoji}\uFE0F|\p{Extended_Pictographic})(?:\p{EMod}|\uFE0F)*(?:\u200D(?:\p{Emoji_Presentation}|\p{Extended_Pictographic})(?:\p{EMod}|\uFE0F)*)*/gu;

const BARE_DOMAINS =
	"com|org|net|edu|gov|info|biz|io|co|ai|app|dev|me|tv|gg|xyz|site|online|store|shop|blog|news|space|tech|link|live|in|uk|us|ca|au|nz|de|fr|es|it|nl|se|no|fi|dk|pl|pt|br|mx|jp|cn|kr|sg|my|id|ph|pk|bd|lk|np|ae|sa|za|ng|ke|ru|ua|tr|ch|at|be|ie|eu|ly|to|fm|am";
const LINK = new RegExp(
	`(?<![\\p{L}\\p{N}@#$_./-])(?:https?://(?:[\\p{L}\\p{N}_-]{1,63}\\.)+[\\p{L}]{2,}|(?:[a-z0-9-]{1,63}\\.)+(?:${BARE_DOMAINS})(?![\\p{L}\\p{N}_@-]))(?::\\d+)?(?:/[^\\s<>"']*[^\\s<>"'.,;:!?)\\]])?/?(?:\\?[^\\s<>"']*[^\\s<>"'.,;:!?)\\]])?`,
	"giu",
);

function weigh(text: string): number {
	let total = 0;
	for (const character of text) {
		const code = character.codePointAt(0) ?? 0;
		const single = code <= 4351 || (code >= 8192 && code <= 8205) || (code >= 8208 && code <= 8223) || (code >= 8242 && code <= 8247);
		total += single ? 1 : 2;
	}
	return total;
}

/** Weighted length of an X post. */
export function xLength(text: string): number {
	let emoji = 0;
	const rest = text
		.normalize("NFC")
		.replace(LINK, "\u0000")
		.replace(EMOJI, (match) => {
			// ©, ® and ™ typed as plain text are ordinary symbols.
			if (/^[©®™]$/u.test(match)) return match;
			emoji++;
			return "";
		});
	const links = rest.split("\u0000").length - 1;
	return weigh(rest.replace(/\u0000/g, "")) + links * X_LINK_LENGTH + emoji * 2;
}

/* -------------------------------------------------------------------- SMS */

const GSM_BASIC = new Set(
	"@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà",
);
const GSM_EXTENDED = new Set("\f^{}\\[~]|€");

export interface SmsCount {
	encoding: "GSM-7" | "UCS-2";
	segments: number;
	/** Units used: septets in GSM-7, 16-bit units in UCS-2. */
	units: number;
	/** Units one part can hold, given the current number of parts. */
	perSegment: number;
	/** Units still free in the last part. */
	remaining: number;
	/** Characters that force UCS-2, each once. */
	nonGsm: string[];
	/** Characters that take two places in GSM-7. */
	doubled: string[];
}

export function countSms(text: string): SmsCount {
	// Phones send one line-feed for a line break.
	const characters = Array.from(text.replace(/\r\n/g, "\n"));
	const nonGsm = [...new Set(characters.filter((c) => !GSM_BASIC.has(c) && !GSM_EXTENDED.has(c)))];
	const isGsm = nonGsm.length === 0;
	const sizes = characters.map((c) => (isGsm ? (GSM_EXTENDED.has(c) ? 2 : 1) : c.length));
	const units = sizes.reduce((sum, size) => sum + size, 0);
	const [single, joined] = isGsm ? [160, 153] : [70, 67];
	const doubled = isGsm ? [...new Set(characters.filter((c) => GSM_EXTENDED.has(c)))] : [];
	const base = { encoding: isGsm ? ("GSM-7" as const) : ("UCS-2" as const), units, nonGsm, doubled };
	if (units <= single) return { ...base, segments: units === 0 ? 0 : 1, perSegment: single, remaining: single - units };
	// A two-unit character is not split between two parts, so a part can end one short.
	let segments = 1;
	let used = 0;
	for (const size of sizes) {
		if (used + size > joined) {
			segments++;
			used = 0;
		}
		used += size;
	}
	return { ...base, segments, perSegment: joined, remaining: joined - used };
}

const SMS_REPLACEMENTS: Record<string, string> = {
	"‘": "'", "’": "'", "‚": "'", "‛": "'", "“": '"', "”": '"', "„": '"', "«": '"', "»": '"', "–": "-", "—": "-", "‐": "-", "‑": "-", "−": "-",
	"…": "...", "•": "-", "\u00a0": " ", "\u2009": " ", "\u202f": " ", "\u200b": "", "\ufeff": "", "\u2060": "", "\t": " ", "`": "'", "´": "'",
};

/** Swaps typographic characters for ones in the GSM-7 alphabet. Letters and emoji are left alone. */
export function simplifyForSms(text: string): string {
	return text.normalize("NFC").replace(/[^\n\r -~]|`/gu, (c) => SMS_REPLACEMENTS[c] ?? c);
}
