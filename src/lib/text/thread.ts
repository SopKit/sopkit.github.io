/** Cuts a long text into numbered posts, at sentence ends where possible, then at spaces. */
import { mastodonLength, threadsLength } from "../social/limits";
import { splitGraphemes, xLength } from "./platform-length";
import { splitSentences } from "./sentences";

export type CountRule = "x" | "visible" | "threads" | "mastodon";
export type Numbering = "1/5" | "(1/5)" | "1." | "none";

const LABELS: Record<Numbering, (index: number, total: number) => string> = {
	"1/5": (index, total) => ` ${index}/${total}`,
	"(1/5)": (index, total) => ` (${index}/${total})`,
	"1.": (index) => `${index}. `,
	none: () => "",
};

const MEASURES: Record<CountRule, (text: string) => number> = {
	x: xLength,
	visible: (text) => splitGraphemes(text).length,
	threads: threadsLength,
	mastodon: mastodonLength,
};

/** A piece with the white space that stood in front of it. */
interface Piece {
	gap: string;
	text: string;
}

function pieces(text: string): Piece[] {
	const ends = splitSentences(text).map(({ end }) => end);
	// Emoji or symbols after the last sentence belong to no sentence, but must not be lost.
	const cuts = [...ends, text.length];
	let from = 0;
	return cuts.flatMap((end) => {
		const chunk = text.slice(from, end);
		from = end;
		const gap = /^\s*/.exec(chunk)?.[0] ?? "";
		return chunk.trim() ? [{ gap: /\n\s*\n/.test(gap) ? "\n\n" : gap.includes("\n") ? "\n" : gap ? " " : "", text: chunk.trim() }] : [];
	});
}

function cutWord(word: string, room: number, size: (text: string) => number): string[] {
	const parts = [""];
	for (const character of splitGraphemes(word)) {
		if (parts[parts.length - 1] && size(parts[parts.length - 1] + character) > room) parts.push("");
		parts[parts.length - 1] += character;
	}
	return parts;
}

function pack(text: string, room: number, size: (text: string) => number): string[] {
	const posts: string[] = [];
	let current = "";
	const push = (gap: string, part: string): boolean => {
		const joined = current ? current + gap + part : part;
		if (size(joined) > room) return false;
		current = joined;
		return true;
	};
	const flush = () => {
		if (current) posts.push(current);
		current = "";
	};
	for (const { gap, text: sentence } of pieces(text)) {
		if (push(gap, sentence)) continue;
		if (size(sentence) <= room) {
			flush();
			push("", sentence);
			continue;
		}
		for (const [index, word] of sentence.split(/\s+/).entries()) {
			if (push(index ? " " : gap, word)) continue;
			flush();
			const parts = cutWord(word, room, size);
			current = parts.pop() ?? "";
			posts.push(...parts);
		}
	}
	flush();
	return posts;
}

export function splitThread(text: string, { limit, rule, numbering }: { limit: number; rule: CountRule; numbering: Numbering }): { text: string; length: number }[] {
	const size = MEASURES[rule];
	const label = LABELS[numbering];
	const source = text.replace(/\r\n?/g, "\n").trim();
	if (!source) return [];
	if (size(source) <= limit) return [{ text: source, length: size(source) }];
	// The label grows with the number of posts, so the room shrinks until the count settles.
	let total = 9;
	for (;;) {
		const posts = pack(source, limit - label(total, total).length, size);
		if (posts.length <= total) {
			return posts.map((post, index) => {
				const mark = label(index + 1, posts.length);
				const full = numbering === "1." ? mark + post : post + mark;
				return { text: full, length: size(full) };
			});
		}
		total = Number("9".repeat(String(posts.length).length));
	}
}
