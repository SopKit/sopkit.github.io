/** Profile bios laid out from the visitor's own facts and cut to the length a service allows. */
import { splitGraphemes } from "@/lib/text/platform-length";
import { type StyleId, styleText } from "@/lib/text/unicode-styles";
import { bare } from "@/lib/writers/draft";
import { swapWords } from "./emoji-text";

export interface BioInput {
	does: string;
	who: string;
	proof: string;
	fun: string;
	place: string;
	action: string;
}

type Part = keyof BioInput;

export interface BioService {
	id: string;
	name: string;
	limit: number;
	note: string;
}

export const BIO_SERVICES: BioService[] = [
	{ id: "instagram", name: "Instagram", limit: 150, note: "150 characters, from Instagram's help pages." },
	{ id: "tiktok", name: "TikTok", limit: 80, note: "80 is the commonly reported limit. TikTok's help pages do not state one." },
	{ id: "x", name: "X", limit: 160, note: "160 characters, from X's help pages. The signs < and > are not accepted." },
	{ id: "bluesky", name: "Bluesky", limit: 256, note: "256 characters, from Bluesky's published data format." },
];

/** Dropped in this order when the text is too long. What you do always stays. */
const LEAST_IMPORTANT: Part[] = ["fun", "place", "proof", "who", "action"];

const upperFirst = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** The emoji for the longest word in the line that has one ("Runs on coffee" is about coffee), or a plain mark. */
function mark(text: string, fallback: string): string {
	const words: string[] = text.match(/\p{L}+/gu) ?? [];
	return [...words].sort((a, b) => b.length - a.length).map((word) => swapWords(word, true)).find((result) => result.matches > 0)?.text ?? fallback;
}

interface Layout {
	id: string;
	name: string;
	write: (v: BioInput) => string;
}

const present = (...lines: (string | false)[]) => lines.filter(Boolean).join("\n");
const forWho = (v: BioInput) => (v.who ? `${v.does} for ${v.who}` : v.does);

const LAYOUTS: Layout[] = [
	{ id: "lines", name: "One fact on each line", write: (v) => present(upperFirst(forWho(v)), upperFirst(v.proof), upperFirst(v.fun), v.place, upperFirst(v.action)) },
	{
		id: "emoji",
		name: "Emoji at the start of each line",
		write: (v) =>
			present(
				`${mark(v.does, "✨")} ${upperFirst(forWho(v))}`,
				v.proof && `${mark(v.proof, "✅")} ${upperFirst(v.proof)}`,
				v.fun && `${mark(v.fun, "💬")} ${upperFirst(v.fun)}`,
				v.place && `📍 ${v.place}`,
				v.action && `👇 ${upperFirst(v.action)}`,
			),
	},
	{ id: "sentence", name: "Two or three sentences", write: (v) => [upperFirst(forWho(v)) + (v.place ? `, ${v.place}` : ""), upperFirst(v.proof), upperFirst(v.fun), upperFirst(v.action)].filter(Boolean).map((text) => (/[.!?]$/.test(text) ? text : `${text}.`)).join(" ") },
	{ id: "bars", name: "Short facts with bars", write: (v) => present([upperFirst(v.does), v.who && `for ${v.who}`, v.proof, v.place].filter(Boolean).join(" | "), upperFirst(v.fun), upperFirst(v.action)) },
	{ id: "proof", name: "Result first", write: (v) => (v.proof ? present(upperFirst(v.proof), upperFirst(forWho(v)), v.place, upperFirst(v.fun), upperFirst(v.action)) : "") },
	{ id: "arrows", name: "Arrow list", write: (v) => present(upperFirst(v.does), v.who && `↳ for ${v.who}`, v.proof && `↳ ${v.proof}`, v.fun && `↳ ${v.fun}`, v.place && `↳ ${v.place}`, v.action && `↳ ${v.action}`) },
	{ id: "soft", name: "Small letters and dots", write: (v) => present(`✧ ${v.does.toLowerCase()} ✧`, [v.who, v.place].filter(Boolean).join(" · ").toLowerCase(), v.proof.toLowerCase(), v.fun.toLowerCase(), v.action.toLowerCase()) },
	{ id: "short", name: "Very short", write: (v) => present([upperFirst(v.does), v.place].filter(Boolean).join(", "), upperFirst(v.fun || v.proof)) },
];

export interface Bio {
	id: string;
	name: string;
	text: string;
	length: number;
	/** Facts left out so that the text fits. */
	leftOut: Part[];
}

export const bioLength = (text: string) => splitGraphemes(text).length;

export function buildBios(input: BioInput, limit: number, firstLineStyle: StyleId | null): Bio[] {
	const facts = Object.fromEntries(Object.entries(input).map(([key, value]) => [key, bare(value.replace(/[<>]/g, ""))])) as unknown as BioInput;
	facts.who = facts.who.replace(/^for\s+/i, "");
	if (!facts.does) return [];
	const seen = new Set<string>();
	return LAYOUTS.flatMap(({ id, name, write }) => {
		const values = { ...facts };
		const leftOut: Part[] = [];
		let text = write(values);
		if (!text) return [];
		for (const part of LEAST_IMPORTANT) {
			if (bioLength(text) <= limit) break;
			if (!values[part]) continue;
			const longer = text;
			values[part] = "";
			text = write(values);
			if (text !== longer) leftOut.push(part);
		}
		if (!text || seen.has(text)) return [];
		seen.add(text);
		if (firstLineStyle) {
			const [first, ...rest] = text.split("\n");
			text = [styleText(first, firstLineStyle).text, ...rest].join("\n");
		}
		return [{ id, name, text, length: bioLength(text), leftOut }];
	});
}
