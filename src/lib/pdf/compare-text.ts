import { diffArrays } from "diff";

/** Word-level comparison of two PDFs, so a changed amount is named and not only coloured. */

export interface PageWord {
	word: string;
	/** 1-based page the word is on. */
	page: number;
}

export interface WordChange {
	kind: "changed" | "added" | "removed";
	before: string;
	after: string;
	/** Page in the original, or null for added text. */
	pageBefore: number | null;
	pageAfter: number | null;
	/** Up to three unchanged words before the change. */
	lead: string;
}

export function pageWords(pages: { page: number; text: string }[]): PageWord[] {
	return pages.flatMap(({ page, text }) =>
		text
			.normalize("NFKC")
			.split(/\s+/)
			.filter(Boolean)
			.map((word) => ({ word, page })),
	);
}

const join = (words: PageWord[]) => words.map((w) => w.word).join(" ");

const endsSentence = (word: PageWord | undefined) => !word || /[.!?:;]$/.test(word.word);

/**
 * "Clause [2.2 Pay now. Clause]" and "[Clause 2.2 Pay now.] Clause" describe the
 * same edit. Moves such a block back to the start of a sentence when it can.
 */
function alignToSentence(block: PageWord[], earlier: PageWord[]): { block: PageWord[]; moved: number } {
	let shifted = block;
	let moved = 0;
	for (let at = earlier.length - 1; !endsSentence(earlier[at]); at--) {
		if (earlier[at].word !== shifted[shifted.length - 1].word) return { block, moved: 0 };
		shifted = [{ word: earlier[at].word, page: shifted[0].page }, ...shifted.slice(0, -1)];
		moved++;
	}
	return { block: shifted, moved };
}

function diffWords(before: PageWord[], after: PageWord[], timeout: number): WordChange[] | null {
	const parts = diffArrays(before, after, { comparator: (a, b) => a.word === b.word, timeout });
	if (!parts) return null;
	const changes: WordChange[] = [];
	const same = (index: number) => (parts[index] && !parts[index].added && !parts[index].removed ? parts[index].value : []);
	for (let i = 0; i < parts.length; i++) {
		const part = parts[i];
		if (!part.added && !part.removed) continue;
		const next = parts[i + 1];
		const pair = next && (next.added || next.removed) && next.added !== part.added ? next : null;
		const earlier = same(i - 1);
		const { block, moved } = pair ? { block: part.value, moved: 0 } : alignToSentence(part.value, earlier);
		const removed = part.removed ? block : pair?.removed ? pair.value : [];
		const added = part.added ? block : pair?.added ? pair.value : [];
		const lead = join(earlier.slice(0, earlier.length - moved).slice(-3));
		if (pair) i++;
		changes.push({
			kind: removed.length && added.length ? "changed" : added.length ? "added" : "removed",
			before: join(removed),
			after: join(added),
			pageBefore: removed[0]?.page ?? null,
			pageAfter: added[0]?.page ?? null,
			lead,
		});
	}
	return changes;
}

/**
 * Compares two texts and returns null when they are so different that a word
 * list would take too long and say little.
 *
 * The whole texts are compared first, so text that only moved to the next page
 * is not reported. Forms and contracts repeat phrases, though, and then matching
 * across pages produces odd pairs; comparing page by page is used when it
 * explains the difference with fewer changes.
 */
export function compareWords(before: PageWord[], after: PageWord[], timeout = 6000): WordChange[] | null {
	const whole = diffWords(before, after, timeout);
	if (whole && whole.length < 2) return whole;
	const last = Math.max(before.slice(-1)[0]?.page ?? 0, after.slice(-1)[0]?.page ?? 0);
	const byPage: WordChange[] = [];
	const started = Date.now();
	for (let page = 1; page <= last; page++) {
		const left = timeout - (Date.now() - started);
		const part = left > 0 ? diffWords(before.filter((w) => w.page === page), after.filter((w) => w.page === page), left) : null;
		if (!part) return whole;
		byPage.push(...part);
	}
	return whole && whole.length <= byPage.length ? whole : byPage;
}

const clip = (text: string, limit = 240) => (text.length > limit ? `${text.slice(0, limit).trimEnd()} … (${text.split(" ").length} words)` : text);

export function describeChange(change: WordChange): string {
	const { kind, before, after, pageBefore, pageAfter } = change;
	const page = pageBefore !== null && pageAfter !== null && pageBefore !== pageAfter ? `Page ${pageBefore}, now page ${pageAfter}` : `Page ${pageBefore ?? pageAfter}`;
	const around = change.lead ? ` after "${change.lead}"` : "";
	if (kind === "changed") return `${page}: "${clip(before)}" became "${clip(after)}"${around}`;
	return `${page}: ${kind} "${clip(kind === "added" ? after : before)}"${around}`;
}

export interface PageScore {
	page: number;
	/** Share of pixels that differ, 0 to 1. */
	share: number;
	/** Set when only one of the files has this page. */
	onlyIn?: "original" | "changed";
}

export function percentLabel(share: number): string {
	if (share <= 0) return "0%";
	const percent = share * 100;
	return percent < 0.01 ? "less than 0.01%" : `${percent.toFixed(2)}%`;
}

export function comparisonSummary(scores: PageScore[], changes: WordChange[] | null, hasText: { original: boolean; changed: boolean }, limit = 200): string {
	const lines: string[] = [];
	const different = scores.filter((s) => s.share > 0 || s.onlyIn);
	lines.push(
		different.length
			? `${different.length} of ${scores.length} compared ${scores.length === 1 ? "page looks" : "pages look"} different: ${different.map((s) => s.page).join(", ")}`
			: `No visible difference on ${scores.length === 1 ? "the compared page" : `the ${scores.length} compared pages`}.`,
	);
	for (const score of different) {
		lines.push(score.onlyIn ? `Page ${score.page}: only in the ${score.onlyIn} PDF` : `Page ${score.page}: ${percentLabel(score.share)} of the page area differs`);
	}
	lines.push("");
	if (!hasText.original || !hasText.changed) {
		const which = !hasText.original && !hasText.changed ? "Neither PDF has" : `The ${hasText.original ? "changed" : "original"} PDF does not have`;
		lines.push(`${which} selectable text on these pages (it may be a scan), so words could not be compared. Use the pictures below.`);
	} else if (!changes) {
		lines.push("The wording is too different to list word by word.");
	} else if (!changes.length) {
		lines.push("Wording: no words were added, removed or changed.");
	} else {
		lines.push(`Wording: ${changes.length} ${changes.length === 1 ? "change" : "changes"}`);
		for (const [i, change] of changes.slice(0, limit).entries()) lines.push(`${i + 1}. ${describeChange(change)}`);
		if (changes.length > limit) lines.push(`… and ${changes.length - limit} more.`);
	}
	return lines.join("\n");
}
