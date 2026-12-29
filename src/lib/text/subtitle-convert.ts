/**
 * SRT to WebVTT and back. Reads real-world files: missing hours or
 * milliseconds, a byte order mark, any line ending, styling tags and blank
 * lines inside a caption. Everything that is changed or lost is reported.
 */

export type SubtitleFormat = "srt" | "vtt";

export interface Cue {
	/** Milliseconds. */
	start: number;
	end: number;
	lines: string[];
	/** WebVTT cue settings, such as "line:0". */
	settings: string;
	/** 1-based line of the timestamps in the source, for messages. */
	sourceLine: number;
}

export interface ParsedSubtitles {
	format: SubtitleFormat;
	cues: Cue[];
	notes: string[];
}

export interface Conversion {
	text: string;
	cueCount: number;
	notes: string[];
}

export class SubtitleError extends Error {}

const TIME = String.raw`(?:(\d{1,4}):)?(\d{1,2}):(\d{1,2})(?:[.,](\d{1,3}))?`;
const TIMING = new RegExp(String.raw`^\s*${TIME}\s*-{1,2}>\s*${TIME}(?:\s+(.*))?$`);

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function toMs(hours = "0", minutes: string, seconds: string, fraction = ""): number {
	return (Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds)) * 1000 + Number(fraction.padEnd(3, "0"));
}

export function formatTime(ms: number, format: SubtitleFormat): string {
	const two = (value: number) => String(value).padStart(2, "0");
	const whole = Math.floor(ms / 1000);
	return `${two(Math.floor(whole / 3600))}:${two(Math.floor(whole / 60) % 60)}:${two(whole % 60)}${format === "vtt" ? "." : ","}${String(ms % 1000).padStart(3, "0")}`;
}

export function detectFormat(text: string): SubtitleFormat {
	return /^\ufeff?\s*WEBVTT(?:\s|$)/.test(text) ? "vtt" : "srt";
}

export function parseSubtitles(raw: string): ParsedSubtitles {
	const text = raw.replace(/^\ufeff/, "").replace(/\r\n?/g, "\n");
	if (!text.trim()) throw new SubtitleError("There is no text to convert yet. Paste subtitles or open a file.");
	const format = detectFormat(text);
	const lines = text.split("\n");
	const timings = lines.flatMap((line, index) => {
		const match = TIMING.exec(line);
		return match ? [{ index, match }] : [];
	});
	if (!timings.length) {
		throw new SubtitleError("No subtitle times were found. Each caption needs a line like 00:00:01,000 --> 00:00:03,000.");
	}

	let noHours = 0;
	let shortFraction = 0;
	let innerBlanks = 0;
	const cues = timings.map(({ index, match }, position): Cue => {
		const [, h1, m1, s1, f1, h2, m2, s2, f2, rest = ""] = match;
		if (h1 === undefined || h2 === undefined) noHours++;
		if ((f1?.length ?? 0) < 3 || (f2?.length ?? 0) < 3) shortFraction++;
		const next = timings[position + 1]?.index ?? lines.length;
		let body = lines.slice(index + 1, next);
		if (format === "vtt") {
			// In WebVTT a blank line always ends the cue; comments and names follow it.
			const blank = body.findIndex((line) => !line.trim());
			if (blank >= 0) body = body.slice(0, blank);
		} else {
			// The number of the next caption belongs to the next caption.
			const last = body.length - 1;
			if (position + 1 < timings.length && /^\s*\d+\s*$/.test(body[last] ?? "") && !body[last - 1]?.trim()) body = body.slice(0, -1);
			while (body.length && !body[body.length - 1].trim()) body = body.slice(0, -1);
			while (body.length && !body[0].trim()) body = body.slice(1);
			const kept = body.filter((line) => line.trim());
			if (kept.length !== body.length) innerBlanks++;
			body = kept;
		}
		return {
			start: toMs(h1, m1, s1, f1),
			end: toMs(h2, m2, s2, f2),
			lines: body.map((line) => line.trimEnd()),
			settings: format === "vtt" ? rest.trim() : "",
			sourceLine: index + 1,
		};
	});

	const notes: string[] = [];
	if (noHours && format === "srt") notes.push(`${count(noHours, "caption")} had times without hours. They were read as minutes and seconds.`);
	if (shortFraction) notes.push(`${count(shortFraction, "caption")} had fewer than three digits for milliseconds. Missing digits were filled with zeros, so 1,5 is one and a half seconds.`);
	if (innerBlanks) notes.push(`${count(innerBlanks, "caption")} had a blank line inside the text. It was removed, because a blank line ends a caption.`);
	const arrows = lines.filter((line, index) => line.includes("-->") && !timings.some((timing) => timing.index === index));
	if (arrows.length) notes.push(`${count(arrows.length, "line")} with --> could not be read as times: "${arrows[0].trim().slice(0, 60)}".`);
	return { format, cues, notes };
}

const ENTITY = /&(?:amp|lt|gt|nbsp|lrm|rlm|quot|apos|#\d+|#x[\da-f]+);/i;
const SIMPLE_TAG = /^<\/?[biu]>$/i;
const OVERRIDE = /\{\\[^}]*\}/g;
const SRT_TAG = /<\/?(?:b|i|u|s|font)(?:\s[^<>]*)?>/gi;
const VTT_TAG = /<\/?(?:c|i|b|u|v|lang|ruby|rt)(?:[.\s][^<>]*)?>|<(?:\d{2,}:)?\d{2}:\d{2}\.\d{3}>/gi;

const escapeText = (text: string) =>
	text
		.split(new RegExp(`(${ENTITY.source})`, "i"))
		.map((part, index) => (index % 2 ? part : part.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")))
		.join("");

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", nbsp: "\u00a0", lrm: "\u200e", rlm: "\u200f", quot: '"', apos: "'" };

function decodeText(text: string): string {
	return text.replace(new RegExp(ENTITY.source, "gi"), (entity) => {
		const body = entity.slice(1, -1).toLowerCase();
		if (!body.startsWith("#")) return NAMED[body];
		const point = body[1] === "x" ? Number.parseInt(body.slice(2), 16) : Number(body.slice(1));
		return point > 0 && point <= 0x10ffff && !(point >= 0xd800 && point <= 0xdfff) ? String.fromCodePoint(point) : entity;
	});
}

/** Position from an SSA override such as {\an8}, written as WebVTT cue settings. Numbers follow the numeric keypad. */
function placement(text: string): string {
	const spot = Number(/\{\\an([1-9])\}/.exec(text)?.[1] ?? 2);
	const settings: string[] = [];
	if (spot >= 7) settings.push("line:0");
	else if (spot >= 4) settings.push("line:50%");
	if (spot % 3 === 1) settings.push("position:0%", "align:start");
	if (spot % 3 === 0) settings.push("position:100%", "align:end");
	return settings.join(" ");
}

function mapTags(line: string, pattern: RegExp, tag: (found: string) => string, text: (plain: string) => string): string {
	let cursor = 0;
	let out = "";
	for (const match of line.matchAll(pattern)) {
		out += text(line.slice(cursor, match.index)) + tag(match[0]);
		cursor = (match.index ?? 0) + match[0].length;
	}
	return out + text(line.slice(cursor));
}

function orderNotes(cues: Cue[], notes: string[]): Cue[] {
	const wrong = cues.filter((cue) => cue.end <= cue.start);
	if (wrong.length) {
		notes.push(`${count(wrong.length, "caption")} end${wrong.length === 1 ? "s" : ""} before or when ${wrong.length === 1 ? "it starts" : "they start"}, first at line ${wrong[0].sourceLine}. Players will not show ${wrong.length === 1 ? "it" : "them"} until you correct the times.`);
	}
	const ordered = [...cues].sort((a, b) => a.start - b.start);
	if (ordered.some((cue, index) => cue !== cues[index])) notes.push("The captions were not in time order. They have been sorted by start time.");
	return ordered;
}

export function srtToVtt(raw: string): Conversion {
	const parsed = parseSubtitles(raw);
	if (parsed.format === "vtt") throw new SubtitleError("This text is already WebVTT: it starts with WEBVTT. Use Convert VTT to SRT for the other direction.");
	const notes = [...parsed.notes];
	let dropped = 0;
	const blocks = orderNotes(parsed.cues, notes).map((cue) => {
		const settings = placement(cue.lines.join("\n"));
		const lines = cue.lines.map((line) =>
			mapTags(
				line.replace(OVERRIDE, "").replace(/\{(\/?[biu])\}/gi, "<$1>"),
				SRT_TAG,
				(found) => {
					if (SIMPLE_TAG.test(found)) return found.toLowerCase();
					if (!found.startsWith("</")) dropped++;
					return "";
				},
				escapeText,
			),
		);
		return [`${formatTime(cue.start, "vtt")} --> ${formatTime(cue.end, "vtt")}${settings ? ` ${settings}` : ""}`, ...lines].join("\n");
	});
	if (dropped) notes.push(`${count(dropped, "font or strikethrough tag was", "font or strikethrough tags were")} removed. WebVTT has no such tags: it uses CSS.`);
	return { text: `WEBVTT\n\n${blocks.join("\n\n")}\n`, cueCount: blocks.length, notes };
}

export function vttToSrt(raw: string, options: { speakers?: boolean } = {}): Conversion {
	const { speakers = true } = options;
	const parsed = parseSubtitles(raw);
	if (parsed.format === "srt") throw new SubtitleError("This text does not start with WEBVTT, so it is not a WebVTT file. If it is SRT, use Convert SRT to VTT.");
	const notes = [...parsed.notes];
	const text = raw.replace(/\r\n?/g, "\n");
	if (/(?:^|\n)\n(?:STYLE|REGION)[ \t]*\n/.test(text)) notes.push("Style and region blocks were left out. SRT has no place for them.");
	const placed = parsed.cues.filter((cue) => cue.settings).length;
	if (placed) notes.push(`${count(placed, "caption")} had position settings, which SRT cannot store. ${placed === 1 ? "It" : "They"} will show at the bottom of the picture.`);
	const blocks = orderNotes(parsed.cues, notes).map((cue, index) => {
		const lines = cue.lines.map((line) =>
			mapTags(
				line,
				VTT_TAG,
				(found) => {
					if (/^<\/?[biu][.>]/i.test(found)) return `${found.startsWith("</") ? "</" : "<"}${found.replace(/^<\/?/, "")[0].toLowerCase()}>`;
					const voice = /^<v(?:\.[^\s>]*)?\s+([^>]+)>$/i.exec(found);
					return voice && speakers ? `${decodeText(voice[1].trim())}: ` : "";
				},
				decodeText,
			).trim(),
		);
		return [String(index + 1), `${formatTime(cue.start, "srt")} --> ${formatTime(cue.end, "srt")}`, ...lines.filter(Boolean)].join("\r\n");
	});
	return { text: `${blocks.join("\r\n\r\n")}\r\n`, cueCount: blocks.length, notes };
}

export const ENCODINGS: { value: string; label: string }[] = [
	{ value: "utf-8", label: "UTF-8" },
	{ value: "utf-16le", label: "UTF-16" },
	{ value: "windows-1252", label: "Western European (Windows-1252)" },
	{ value: "windows-1250", label: "Central European (Windows-1250)" },
	{ value: "windows-1251", label: "Cyrillic (Windows-1251)" },
	{ value: "windows-1253", label: "Greek (Windows-1253)" },
	{ value: "windows-1254", label: "Turkish (Windows-1254)" },
	{ value: "windows-1255", label: "Hebrew (Windows-1255)" },
	{ value: "windows-1256", label: "Arabic (Windows-1256)" },
	{ value: "gb18030", label: "Simplified Chinese (GB18030)" },
	{ value: "big5", label: "Traditional Chinese (Big5)" },
	{ value: "shift_jis", label: "Japanese (Shift JIS)" },
	{ value: "euc-kr", label: "Korean (EUC-KR)" },
];

/** UTF-8 and UTF-16 are certain; anything else is a guess that the visitor can correct. */
export function guessEncoding(bytes: Uint8Array): { encoding: string; certain: boolean } {
	if (bytes[0] === 0xff && bytes[1] === 0xfe) return { encoding: "utf-16le", certain: true };
	if (bytes[0] === 0xfe && bytes[1] === 0xff) return { encoding: "utf-16be", certain: true };
	try {
		new TextDecoder("utf-8", { fatal: true }).decode(bytes);
		return { encoding: "utf-8", certain: true };
	} catch {
		return { encoding: "windows-1252", certain: false };
	}
}

export function renameSubtitle(name: string, format: SubtitleFormat): string {
	return `${name.replace(/\.[^.\\/]+$/, "") || "subtitles"}.${format}`;
}
