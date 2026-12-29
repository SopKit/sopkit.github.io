/**
 * Compares typed words with the passage and turns the result into speeds.
 *
 * Words are aligned, not matched by position: if you skip one word, only that
 * word is marked missed and the rest of the line still counts.
 */
import { countKeystrokes, isPrefixOf, normalizeHindi, splitWords } from "./hindi-text";

export const KEYSTROKES_PER_WORD = 5;

/** Alignment costs. Two unlike words cost slightly less than "one missed, one extra". */
const SUB_MIN = 0.6;
const SUB_SPREAD = 0.7;
const EXTRA = 1.4;
const SKIP_FIRST = 1;
const SKIP_NEXT = 0.2;
/** How far ahead of the typed position a skip is searched for. */
const LOOKAHEAD = 400;

export type RefStatus = "right" | "wrong" | "missed" | "pending";

export type Step =
	| { kind: "right" | "wrong"; ref: number; typed: number }
	| { kind: "missed"; ref: number }
	| { kind: "extra"; typed: number };

function likeness(a: string, b: string): number {
	const max = Math.max(a.length, b.length);
	if (max === 0) return 1;
	const min = Math.min(a.length, b.length);
	let head = 0;
	while (head < min && a[head] === b[head]) head++;
	let tail = 0;
	while (tail < min - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;
	return (head + tail) / max;
}

/**
 * Keeps the cost rows between calls, so adding a word costs one row instead of
 * the whole table.
 */
export class WordAligner {
	private readonly ref: string[];
	private typed: string[] = [];
	/** hit[i][j]: best cost of i typed against j passage words, last step not a skip. */
	private hit: Float32Array[] = [];
	/** skip[i][j]: same, last step skipped passage word j. */
	private skip: Float32Array[] = [];

	constructor(referenceWords: string[]) {
		this.ref = referenceWords.map(normalizeHindi);
		const m = this.ref.length;
		const hit0 = new Float32Array(m + 1).fill(Infinity);
		const skip0 = new Float32Array(m + 1).fill(Infinity);
		hit0[0] = 0;
		for (let j = 1; j <= Math.min(m, LOOKAHEAD); j++) skip0[j] = SKIP_FIRST + SKIP_NEXT * (j - 1);
		this.hit.push(hit0);
		this.skip.push(skip0);
	}

	private addRow(word: string) {
		const i = this.typed.push(word);
		const m = this.ref.length;
		const ph = this.hit[i - 1];
		const ps = this.skip[i - 1];
		const h = new Float32Array(m + 1).fill(Infinity);
		const s = new Float32Array(m + 1).fill(Infinity);
		const to = Math.min(m, i + LOOKAHEAD);
		h[0] = Math.min(ph[0], ps[0]) + EXTRA;
		for (let j = 1; j <= to; j++) {
			const diag = Math.min(ph[j - 1], ps[j - 1]);
			const same = word === this.ref[j - 1];
			const sub = same ? 0 : SUB_MIN + SUB_SPREAD * (1 - likeness(word, this.ref[j - 1]));
			h[j] = Math.min(diag + sub, Math.min(ph[j], ps[j]) + EXTRA);
			s[j] = Math.min(h[j - 1] + SKIP_FIRST, s[j - 1] + SKIP_NEXT);
		}
		this.hit.push(h);
		this.skip.push(s);
	}

	/** Aligns the typed words with the start of the passage; what is left over is simply not reached yet. */
	align(typedWords: string[]): Step[] {
		const words = typedWords.map(normalizeHindi);
		let keep = 0;
		while (keep < this.typed.length && keep < words.length && this.typed[keep] === words[keep]) keep++;
		this.typed.length = keep;
		this.hit.length = keep + 1;
		this.skip.length = keep + 1;
		for (let i = keep; i < words.length; i++) this.addRow(words[i]);

		const n = words.length;
		const last = this.hit[n];
		let j = 0;
		for (let k = 1; k < last.length; k++) if (last[k] < last[j] - 1e-4) j = k;

		const steps: Step[] = [];
		let i = n;
		let inSkip = false;
		const near = (a: number, b: number) => Math.abs(a - b) < 1e-3;
		while (i > 0 || j > 0) {
			if (inSkip) {
				const cost = this.skip[i][j];
				steps.push({ kind: "missed", ref: j - 1 });
				j--;
				inSkip = !(this.hit[i][j] !== Infinity && near(this.hit[i][j] + SKIP_FIRST, cost));
				continue;
			}
			if (i === 0) {
				// Only skips can start before the first typed word.
				inSkip = true;
				continue;
			}
			const cost = this.hit[i][j];
			if (j > 0) {
				const same = words[i - 1] === this.ref[j - 1];
				const sub = same ? 0 : SUB_MIN + SUB_SPREAD * (1 - likeness(words[i - 1], this.ref[j - 1]));
				const fromHit = this.hit[i - 1][j - 1];
				const fromSkip = this.skip[i - 1][j - 1];
				if (near(Math.min(fromHit, fromSkip) + sub, cost)) {
					steps.push({ kind: same ? "right" : "wrong", ref: j - 1, typed: i - 1 });
					i--;
					j--;
					inSkip = fromSkip < fromHit;
					continue;
				}
			}
			steps.push({ kind: "extra", typed: i - 1 });
			inSkip = this.skip[i - 1][j] < this.hit[i - 1][j];
			i--;
		}
		return steps.reverse();
	}
}

/** Splits the box into finished words and the word still being typed. */
export function splitTyped(typed: string): { done: string[]; partial: string } {
	const words = splitWords(typed);
	if (words.length === 0 || /\s$/.test(typed)) return { done: words, partial: "" };
	return { done: words.slice(0, -1), partial: words[words.length - 1] };
}

export interface Mistake {
	kind: "wrong" | "missed" | "extra";
	expected: string;
	typed: string;
}

export interface ScoreInput {
	referenceWords: string[];
	typed: string;
	/** Time used, in seconds. */
	seconds: number;
	/** Whether a word cut off by the clock was right so far. Layouts that type ि first need their own rule. */
	onTheWay?: (partial: string, expected: string) => boolean;
}

export interface Score {
	seconds: number;
	keystrokes: number;
	right: number;
	wrong: number;
	missed: number;
	extra: number;
	/** right + wrong + extra */
	typedWords: number;
	/** wrong + missed + extra */
	errors: number;
	/** (keystrokes ÷ 5) ÷ minutes */
	grossWpm: number;
	/** (keystrokes ÷ 5 − errors) ÷ minutes, never below 0 */
	netWpm: number;
	/** right ÷ typedWords × 100 */
	accuracy: number;
	/** CPCT's published formula: all typed words ÷ minutes. */
	cpctGross: number;
	/** CPCT's published formula: correct words ÷ minutes. */
	cpctNet: number;
	mistakes: Mistake[];
	/** The word that was still being typed when time ran out, when it was right so far. */
	unfinished: string;
}

export function scoreAttempt({ referenceWords, typed, seconds, onTheWay = isPrefixOf }: ScoreInput, aligner = new WordAligner(referenceWords)): Score {
	const words = splitWords(typed);
	const steps = aligner.align(words);

	let unfinished = "";
	const lastStep = steps[steps.length - 1];
	if (lastStep && lastStep.kind === "wrong" && !/\s$/.test(typed)) {
		// Cut off mid-word: neither right nor wrong.
		if (onTheWay(words[lastStep.typed], referenceWords[lastStep.ref])) {
			unfinished = words[lastStep.typed];
			steps.pop();
		}
	}

	const mistakes: Mistake[] = [];
	let right = 0;
	let wrong = 0;
	let missed = 0;
	let extra = 0;
	for (const step of steps) {
		if (step.kind === "right") right++;
		else if (step.kind === "wrong") {
			wrong++;
			mistakes.push({ kind: "wrong", expected: referenceWords[step.ref], typed: words[step.typed] });
		} else if (step.kind === "missed") {
			missed++;
			mistakes.push({ kind: "missed", expected: referenceWords[step.ref], typed: "" });
		} else {
			extra++;
			mistakes.push({ kind: "extra", expected: "", typed: words[step.typed] });
		}
	}

	const keystrokes = countKeystrokes(typed);
	const typedWords = right + wrong + extra;
	const errors = wrong + missed + extra;
	const minutes = seconds / 60;
	const per = (x: number) => (minutes > 0 ? x / minutes : 0);
	return {
		seconds,
		keystrokes,
		right,
		wrong,
		missed,
		extra,
		typedWords,
		errors,
		grossWpm: per(keystrokes / KEYSTROKES_PER_WORD),
		netWpm: Math.max(0, per(keystrokes / KEYSTROKES_PER_WORD - errors)),
		accuracy: typedWords > 0 ? (right / typedWords) * 100 : 0,
		cpctGross: per(typedWords),
		cpctNet: per(right),
		mistakes,
		unfinished,
	};
}
