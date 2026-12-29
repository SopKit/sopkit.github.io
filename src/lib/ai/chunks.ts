/** Cuts a long text into overlapping pieces that never pass the chosen size. */

export type Counter = (text: string) => number;
export type KeepWhole = "paragraphs" | "sentences" | "words";

export interface Chunk {
	text: string;
	/** Place in the source, in UTF-16 units, before the white space at the ends is cut. */
	start: number;
	end: number;
	size: number;
}
export interface ChunkOptions {
	size: number;
	overlap: number;
	keep: KeepWhole;
	count: Counter;
}

export const countWords: Counter = (text) => text.match(/\S+/g)?.length ?? 0;
export const countCharacters: Counter = (text) => {
	let total = 0;
	for (const _ of text) total++;
	return total;
};
/** OpenAI's rule of thumb for English, used until the real tokenizer has loaded. */
export const estimateTokens: Counter = (text) => Math.ceil(countCharacters(text) / 4);

/** How good a place the end of a piece is to cut: 3 blank line, 2 sentence end, 1 between words, 0 inside a word. */
interface Piece {
	start: number;
	end: number;
	size: number;
	cut: 0 | 1 | 2 | 3;
}

type SegmenterClass = new (locale: undefined, options: { granularity: "grapheme" }) => { segment(text: string): Iterable<{ segment: string }> };
function graphemes(text: string): string[] {
	const { Segmenter } = Intl as unknown as { Segmenter?: SegmenterClass };
	return Segmenter ? Array.from(new Segmenter(undefined, { granularity: "grapheme" }).segment(text), (part) => part.segment) : Array.from(text);
}

function toPieces(text: string, limit: number, count: Counter): Piece[] {
	const pieces: Piece[] = [];
	const blank = /\s*/y;
	// White space goes with the word after it, the way the tokenizers group it.
	for (const match of text.matchAll(/\s*[^\s。！？]+[。！？]*|\s*[。！？]+/g)) {
		const start = match.index;
		const end = start + match[0].length;
		blank.lastIndex = end;
		const after = blank.exec(text)?.[0] ?? "";
		const cut = end + after.length >= text.length || /\n[^\S\n]*\n/.test(after) ? 3 : /[.!?。！？।…]["'”’)\]]*$/.test(match[0]) || after.includes("\n") ? 2 : 1;
		const size = count(match[0]);
		if (size <= limit) {
			pieces.push({ start, end, size, cut });
			continue;
		}
		// One word longer than a chunk, such as a long address or a text without spaces.
		const parts = graphemes(match[0]);
		const step = Math.max(1, Math.floor((parts.length * limit) / size / 8));
		let from = start;
		for (let index = 0; index < parts.length; index += step) {
			const part = parts.slice(index, index + step).join("");
			pieces.push({ start: from, end: from + part.length, size: count(part), cut: index + step >= parts.length ? cut : 0 });
			from += part.length;
		}
	}
	return pieces;
}

export function splitText(text: string, { size, overlap, keep, count }: ChunkOptions): Chunk[] {
	if (!Number.isInteger(size) || size < 10) throw new Error("Chunk size must be a whole number of at least 10.");
	if (!Number.isInteger(overlap) || overlap < 0) throw new Error("Overlap must be 0 or a whole number.");
	if (overlap > size / 2) throw new Error("Overlap can be at most half of the chunk size.");
	const pieces = toPieces(text, size, count);
	const slice = (from: number, to: number) => text.slice(pieces[from].start, pieces[to - 1].end);
	const wanted = keep === "paragraphs" ? [3, 2] : keep === "sentences" ? [2] : [];
	const chunks: Chunk[] = [];
	let from = 0;
	let done = 0;
	while (done < pieces.length) {
		let to = from;
		let total = 0;
		while (to < pieces.length && (total + pieces[to].size <= size || to === from)) total += pieces[to++].size;
		// The parts can add up to a little less than the whole, so the finished piece is measured too.
		while (to > from + 1 && to > done && count(slice(from, to).trim()) > size) total -= pieces[--to].size;
		if (to <= done) {
			// The repeated part left no room for anything new.
			from = done;
			continue;
		}
		let end = to;
		if (to < pieces.length) {
			for (const level of wanted) {
				let filled = total;
				let found = 0;
				for (let index = to; index > done && filled >= size / 3; index--) {
					if (pieces[index - 1].cut >= level) {
						found = index;
						break;
					}
					filled -= pieces[index - 1].size;
				}
				if (found) {
					end = found;
					break;
				}
			}
		}
		const raw = slice(from, end);
		const cleaned = raw.trim();
		const start = pieces[from].start + raw.indexOf(cleaned);
		chunks.push({ text: cleaned, start, end: start + cleaned.length, size: count(cleaned) });
		done = end;
		const first = from;
		let shared = 0;
		from = end;
		while (from > first + 1 && shared + pieces[from - 1].size <= overlap) shared += pieces[--from].size;
	}
	return chunks;
}
