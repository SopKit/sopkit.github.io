/** Compares two texts line by line, and changed lines word by word. */

import { diffArrays } from "diff";
import { splitGraphemes } from "./platform-length";

export interface Piece {
	text: string;
	changed: boolean;
}

export interface Side {
	/** Line number, from 1. */
	line: number;
	pieces: Piece[];
}

export interface Row {
	kind: "same" | "changed" | "removed" | "added";
	left: Side | null;
	right: Side | null;
}

export interface CompareOptions {
	ignoreCase?: boolean;
	ignoreSpaces?: boolean;
	ignoreBlankLines?: boolean;
	/** Marks single letters inside a changed line, not whole words. */
	letters?: boolean;
}

export interface Comparison {
	rows: Row[];
	same: number;
	changed: number;
	removed: number;
	added: number;
	/** The texts differ too much for a full search, so the result shows them as replaced from the first difference on. */
	rough: boolean;
}

const MAX_WORK = 6000;

function linesOf(text: string): string[] {
	const lines = text.split(/\r\n|\r|\n/);
	if (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();
	return text === "" ? [] : lines;
}

const whole = (text: string, changed = false): Piece[] => [{ text, changed }];

// Chinese, Japanese and Thai write no spaces, so there every sign counts as a word.
const WORDS = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]|(?:(?![\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}])[\p{L}\p{M}\p{N}_\u200c\u200d])+|\s+|[^]/gu;

/** The two lines in pieces, and the share of characters that they have in common, 0 to 1. */
function pieces(left: string, right: string, options: CompareOptions): { left: Piece[]; right: Piece[]; alike: number } {
	const fold = (text: string) => (options.ignoreCase ? text.toLowerCase() : text);
	const split = (text: string) => (options.letters ? splitGraphemes(text) : (text.match(WORDS) ?? []));
	const [from, to] = [split(left), split(right)];
	const found = from.length + to.length > 40_000 ? undefined : diffArrays(from.map(fold), to.map(fold), { timeout: 300 });
	if (!found) return { left: whole(left, true), right: whole(right, true), alike: 0 };
	const [a, b]: [Piece[], Piece[]] = [[], []];
	let [i, j, shared] = [0, 0, 0];
	const piece = (text: string, changed: boolean): Piece => ({ text, changed: changed && !(options.ignoreSpaces && !text.trim()) });
	// The pieces come from the lines themselves, because the comparison may have changed their case.
	for (const { value, added, removed } of found) {
		const count = value.length;
		if (!added) a.push(piece(from.slice(i, (i += count)).join(""), removed));
		if (!removed) b.push(piece(to.slice(j, (j += count)).join(""), added));
		if (!added && !removed) shared += value.join("").trim().length;
	}
	const size = Math.max(left.trim().length, right.trim().length);
	return { left: a, right: b, alike: size ? shared / size : 1 };
}

export function compareTexts(left: string, right: string, options: CompareOptions = {}): Comparison {
	const key = (line: string) => {
		const spaced = options.ignoreSpaces ? line.replace(/[\s\u200b\ufeff]+/g, " ").trim() : line;
		return options.ignoreCase ? spaced.toLowerCase() : spaced;
	};
	const [a, b] = [linesOf(left), linesOf(right)];
	const pick = (lines: string[]) => lines.map((text, i) => ({ text, line: i + 1, key: key(text) })).filter((item) => !options.ignoreBlankLines || item.text.trim());
	const [before, after] = [pick(a), pick(b)];

	let found = diffArrays(before.map((item) => item.key), after.map((item) => item.key), { maxEditLength: MAX_WORK, timeout: 1500 });
	let rough = false;
	if (!found) {
		rough = true;
		let start = 0;
		while (start < before.length && start < after.length && before[start].key === after[start].key) start++;
		let end = 0;
		while (end < before.length - start && end < after.length - start && before[before.length - 1 - end].key === after[after.length - 1 - end].key) end++;
		const part = (value: string[], added: boolean, removed: boolean) => ({ value, added, removed, count: value.length });
		found = [
			part(before.slice(0, start).map((item) => item.key), false, false),
			part(before.slice(start, before.length - end).map((item) => item.key), false, true),
			part(after.slice(start, after.length - end).map((item) => item.key), true, false),
			part(before.slice(before.length - end).map((item) => item.key), false, false),
		].filter((item) => item.value.length);
	}

	const rows: Row[] = [];
	let [i, j] = [0, 0];
	let removed: typeof before = [];
	let added: typeof after = [];
	const flush = () => {
		// Lines that were replaced stand next to each other when enough of the words are the same.
		let r = 0;
		let n = 0;
		const single = (item: { text: string; line: number }, kind: "removed" | "added") =>
			rows.push(kind === "removed" ? { kind, left: { line: item.line, pieces: whole(item.text) }, right: null } : { kind, left: null, right: { line: item.line, pieces: whole(item.text) } });
		while (r < removed.length && n < added.length) {
			let partner = -1;
			let best = { alike: removed.length === added.length ? 0.2 : 0.4, left: [] as Piece[], right: [] as Piece[] };
			// Looking a few lines ahead finds the partner behind an inserted line.
			for (let look = n; look < Math.min(added.length, n + 4); look++) {
				const pair = pieces(removed[r].text, added[look].text, options);
				if (pair.alike > best.alike) [partner, best] = [look, pair];
				if (removed.length === added.length || pair.alike > 0.8) break;
			}
			if (partner < 0) {
				single(removed[r++], "removed");
				if (removed.length - r < added.length - n) single(added[n++], "added");
				continue;
			}
			while (n < partner) single(added[n++], "added");
			rows.push({ kind: "changed", left: { line: removed[r].line, pieces: best.left }, right: { line: added[n].line, pieces: best.right } });
			r++;
			n++;
		}
		while (r < removed.length) single(removed[r++], "removed");
		while (n < added.length) single(added[n++], "added");
		removed = [];
		added = [];
	};
	for (const part of found) {
		const count = part.value.length;
		if (part.added) added.push(...after.slice(j, (j += count)));
		else if (part.removed) removed.push(...before.slice(i, (i += count)));
		else {
			flush();
			for (let k = 0; k < count; k++, i++, j++) rows.push({ kind: "same", left: { line: before[i].line, pieces: whole(before[i].text) }, right: { line: after[j].line, pieces: whole(after[j].text) } });
		}
	}
	flush();
	const count = (kind: Row["kind"]) => rows.reduce((sum, row) => sum + (row.kind === kind ? 1 : 0), 0);
	return { rows, same: count("same"), changed: count("changed"), removed: count("removed"), added: count("added"), rough };
}

/** The usual text form of a difference: "-" for lines only on the left, "+" for lines only on the right. */
export function toPatch(rows: Row[], context = 3): string {
	const near = new Set<number>();
	rows.forEach((row, i) => {
		if (row.kind !== "same") for (let k = i - context; k <= i + context; k++) near.add(k);
	});
	const text = (side: Side | null) => side?.pieces.map((piece) => piece.text).join("") ?? "";
	const output: string[] = [];
	for (let i = 0; i < rows.length; i++) {
		if (!near.has(i)) continue;
		let end = i;
		while (near.has(end) && end < rows.length) end++;
		const block = rows.slice(i, end);
		const lines: string[] = [];
		let minus: string[] = [];
		let plus: string[] = [];
		const flush = () => {
			lines.push(...minus, ...plus);
			minus = [];
			plus = [];
		};
		for (const row of block) {
			if (row.kind === "same") {
				flush();
				lines.push(` ${text(row.left)}`);
				continue;
			}
			if (row.left) minus.push(`-${text(row.left)}`);
			if (row.right) plus.push(`+${text(row.right)}`);
		}
		flush();
		const [a, b] = [block.filter((row) => row.left), block.filter((row) => row.right)];
		const range = (side: Row[], pick: "left" | "right") => {
			const before = rows.slice(0, i).filter((row) => row[pick]).pop()?.[pick]?.line ?? 0;
			return `${side.length ? (side[0][pick]?.line ?? 0) : before},${side.length}`;
		};
		output.push(`@@ -${range(a, "left")} +${range(b, "right")} @@`, ...lines);
		i = end - 1;
	}
	return output.join("\n");
}
