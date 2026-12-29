/** Adds letter accuracy and the key depression rate to the word-by-word score shared with the Hindi test. */
import { scoreAttempt, type Score } from "./hindi-score";

/** The fewest single-letter changes that turn one word into the other. */
export function editDistance(a: string, b: string): number {
	let row = Array.from({ length: b.length + 1 }, (_, j) => j);
	for (let i = 1; i <= a.length; i++) {
		const next = [i];
		for (let j = 1; j <= b.length; j++) next.push(Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
		row = next;
	}
	return row[b.length];
}

export interface EnglishScore extends Score {
	/** Wrong, missing and additional letters in the words with a mistake. */
	letterErrors: number;
	/** Share of the keystrokes that were right, 0 to 100. */
	letterAccuracy: number;
	keysPerHour: number;
}

export function scoreEnglish(referenceWords: string[], typed: string, seconds: number): EnglishScore {
	const score = scoreAttempt({ referenceWords, typed, seconds });
	const letterErrors = score.mistakes.reduce((sum, m) => sum + editDistance(m.typed, m.expected), 0);
	return {
		...score,
		letterErrors,
		letterAccuracy: score.keystrokes > 0 ? Math.max(0, ((score.keystrokes - letterErrors) / score.keystrokes) * 100) : 0,
		keysPerHour: seconds > 0 ? (score.keystrokes * 3600) / seconds : 0,
	};
}
