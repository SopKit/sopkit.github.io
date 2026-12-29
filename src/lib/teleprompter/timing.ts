/**
 * Timing maths for the teleprompter.
 *
 * The scroll is driven by words, not by pixels. The clock says how many words
 * should have been read by now (words = wpm × minutes); a track built from the
 * measured lines says how far the text must have moved to put that word on the
 * reading line. So the last word arrives after exactly words ÷ wpm minutes,
 * whatever the font size, margins or screen.
 */

export const MIN_WPM = 40;
export const MAX_WPM = 300;

export function clampWpm(wpm: number): number {
	if (!Number.isFinite(wpm)) return 130;
	return Math.min(MAX_WPM, Math.max(MIN_WPM, Math.round(wpm)));
}

/* ------------------------------------------------------------------ */
/* Words                                                               */
/* ------------------------------------------------------------------ */

export interface WordSpan {
	start: number;
	end: number;
}

/** Scripts written without spaces between words. */
const UNSPACED = /[\u0E00-\u0EFF\u1000-\u109F\u1780-\u17FF\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF]/;
const HAS_WORD = /[\p{L}\p{N}]/u;

type WordSegmenter = {
	segment(text: string): Iterable<{ segment: string; index: number; isWordLike?: boolean }>;
};

let segmenter: WordSegmenter | null | undefined;

function wordSegmenter(): WordSegmenter | null {
	if (segmenter === undefined) {
		const Ctor = (Intl as unknown as { Segmenter?: new (l: undefined, o: { granularity: "word" }) => WordSegmenter }).Segmenter;
		segmenter = Ctor ? new Ctor(undefined, { granularity: "word" }) : null;
	}
	return segmenter;
}

/**
 * Positions of the words in a piece of text. A word is a run without spaces
 * that holds a letter or a digit, so a lone dash or bullet costs no time.
 * Chinese, Japanese, Thai and similar text is split with Intl.Segmenter.
 */
export function wordSpans(text: string): WordSpan[] {
	const spans: WordSpan[] = [];
	const token = /\S+/g;
	for (let m = token.exec(text); m; m = token.exec(text)) {
		if (!HAS_WORD.test(m[0])) continue;
		const words = UNSPACED.test(m[0]) ? wordSegmenter() : null;
		if (!words) {
			spans.push({ start: m.index, end: m.index + m[0].length });
			continue;
		}
		for (const part of words.segment(m[0])) {
			if (part.isWordLike) spans.push({ start: m.index + part.index, end: m.index + part.index + part.segment.length });
		}
	}
	return spans;
}

export function countWords(text: string): number {
	return wordSpans(text).length;
}

export interface ScriptParagraph {
	text: string;
	words: number;
	/** Words before this paragraph. */
	startWord: number;
	/** True when a blank line stands before it. */
	gap: boolean;
}

/** One paragraph for each non-empty line of the script. */
export function splitScript(script: string): ScriptParagraph[] {
	const out: ScriptParagraph[] = [];
	let startWord = 0;
	let gap = false;
	for (const line of script.replace(/\r\n?/g, "\n").split("\n")) {
		const text = line.trim();
		if (text === "") {
			gap = out.length > 0;
			continue;
		}
		const words = countWords(text);
		out.push({ text, words, startWord, gap });
		startWord += words;
		gap = false;
	}
	return out;
}

/* ------------------------------------------------------------------ */
/* Time                                                                */
/* ------------------------------------------------------------------ */

export function secondsForWords(words: number, wpm: number): number {
	return wpm > 0 ? (Math.max(0, words) * 60) / wpm : 0;
}

/** Speed that finishes `words` in `seconds`, before any limit is applied. */
export function wpmForDuration(words: number, seconds: number): number {
	return seconds > 0 ? (words * 60) / seconds : 0;
}

/** Longest step one frame may add, so a tab that was asleep does not jump ahead. */
export const MAX_FRAME_SECONDS = 0.25;

/** Word position after `deltaSeconds` more, whatever the frame rate. */
export function advance(word: number, deltaSeconds: number, wpm: number, totalWords: number): number {
	const dt = Math.min(MAX_FRAME_SECONDS, Math.max(0, deltaSeconds));
	return Math.min(totalWords, word + (dt * wpm) / 60);
}

/** 0:00, 4:05 or 1:02:03. */
export function formatClock(seconds: number): string {
	const s = Math.max(0, Math.round(seconds));
	const h = Math.floor(s / 3600);
	const m = Math.floor((s % 3600) / 60);
	const ss = String(s % 60).padStart(2, "0");
	return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/** Reads "4", "4.5" (minutes) or "4:30". Returns seconds, or null when it is not a time. */
export function parseDuration(text: string): number | null {
	const t = text.trim();
	const parts = /^(\d{1,3}):([0-5]?\d)$/.exec(t);
	if (parts) {
		const seconds = Number(parts[1]) * 60 + Number(parts[2]);
		return seconds > 0 ? seconds : null;
	}
	if (!/^\d{1,3}([.,]\d+)?$/.test(t)) return null;
	const minutes = Number(t.replace(",", "."));
	return minutes > 0 ? minutes * 60 : null;
}

/* ------------------------------------------------------------------ */
/* Track: word → scroll position                                       */
/* ------------------------------------------------------------------ */

export interface TrackLine {
	/** Top of the line, in pixels from the top of the first line. */
	top: number;
	/** Index of the first word on the line. */
	firstWord: number;
}

export interface Track {
	/** positions[w] = scroll offset when word w is on the reading line; one entry past the last word. */
	positions: Float64Array;
	lines: TrackLine[];
	totalWords: number;
}

/** Words of context used to even out the speed between full and short lines. */
const SMOOTHING_WORDS = 8;

/** Groups measured word tops into lines. Words within `tolerance` pixels share a line. */
export function linesFromWordTops(tops: ArrayLike<number>, tolerance: number): TrackLine[] {
	const lines: TrackLine[] = [];
	for (let w = 0; w < tops.length; w++) {
		const last = lines[lines.length - 1];
		if (!last || tops[w] - last.top > tolerance) lines.push({ top: tops[w], firstWord: w });
	}
	const base = lines[0]?.top ?? 0;
	return lines.map((l) => ({ ...l, top: l.top - base }));
}

/**
 * Builds the track. Each line gets exactly the time its words need. A straight
 * version of that would lurch at every short line, so the curve is averaged
 * over a few words each side; the window shrinks to nothing at both ends, which
 * keeps the first and last positions, and the total time, exact.
 */
export function buildTrack(lines: TrackLine[], totalWords: number, endTop: number): Track {
	const n = totalWords;
	const raw = new Float64Array(n + 1);
	for (let k = 0; k < lines.length; k++) {
		const from = lines[k].firstWord;
		const to = k + 1 < lines.length ? lines[k + 1].firstWord : n;
		const y0 = lines[k].top;
		const y1 = k + 1 < lines.length ? lines[k + 1].top : endTop;
		for (let w = from; w < to; w++) raw[w] = y0 + ((y1 - y0) * (w - from)) / (to - from);
	}
	raw[n] = n > 0 ? endTop : 0;

	const sums = new Float64Array(n + 2);
	for (let w = 0; w <= n; w++) sums[w + 1] = sums[w] + raw[w];
	const positions = new Float64Array(n + 1);
	for (let w = 0; w <= n; w++) {
		const half = Math.min(SMOOTHING_WORDS, w, n - w);
		positions[w] = (sums[w + half + 1] - sums[w - half]) / (2 * half + 1);
	}
	return { positions, lines, totalWords: n };
}

/** Scroll offset for a (fractional) word position. */
export function offsetAtWord(track: Track, word: number): number {
	const { positions, totalWords } = track;
	const w = Math.min(totalWords, Math.max(0, word));
	const i = Math.floor(w);
	if (i >= totalWords) return positions[totalWords] ?? 0;
	return positions[i] + (positions[i + 1] - positions[i]) * (w - i);
}

/** Word position for a scroll offset: the reverse of offsetAtWord, used after scrolling by hand. */
export function wordAtOffset(track: Track, offset: number): number {
	const { positions, totalWords } = track;
	if (totalWords === 0 || offset <= positions[0]) return 0;
	if (offset >= positions[totalWords]) return totalWords;
	let lo = 0;
	let hi = totalWords;
	while (hi - lo > 1) {
		const mid = (lo + hi) >> 1;
		if (positions[mid] <= offset) lo = mid;
		else hi = mid;
	}
	const span = positions[hi] - positions[lo];
	return span > 0 ? lo + (offset - positions[lo]) / span : lo;
}

/** Index of the last item in `starts` that is at or before `word`. */
export function indexAtWord(starts: ArrayLike<number>, word: number): number {
	let lo = 0;
	let hi = starts.length - 1;
	while (lo < hi) {
		const mid = (lo + hi + 1) >> 1;
		if (starts[mid] <= word + 1e-6) lo = mid;
		else hi = mid - 1;
	}
	return Math.max(0, lo);
}

/**
 * Where a "previous" or "next" press should go. "Previous" returns to the start
 * of the current item first, unless you are already within `slack` words of it.
 */
export function stepIndex(starts: ArrayLike<number>, word: number, direction: 1 | -1, slack = 3): number {
	const here = indexAtWord(starts, word);
	if (direction === 1) return Math.min(starts.length - 1, here + 1);
	return word - starts[here] > slack ? here : Math.max(0, here - 1);
}

/* ------------------------------------------------------------------ */
/* Colour                                                              */
/* ------------------------------------------------------------------ */

function luminance(hex: string): number {
	const n = Number.parseInt(hex.slice(1), 16);
	const channel = (v: number) => {
		const c = v / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

/** WCAG contrast ratio of two #rrggbb colours, 1 to 21. */
export function contrastRatio(a: string, b: string): number {
	const x = luminance(a);
	const y = luminance(b);
	return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
