/** Counts and times for the word counter. Pure functions. */

import { countWords as countWordRuns } from "@/lib/notepad/text";
import { countLengths } from "./platform-length";
import { countParagraphs, splitSentences, type ParagraphMode } from "./sentences";

/** Average silent reading speed for English non-fiction (Brysbaert, 2019). */
export const READING_WPM = 238;
/** An unhurried speaking pace. Reading aloud averaged 183 in the same review. */
export const SPEAKING_WPM = 130;
export const MIN_WPM = 20;
export const MAX_WPM = 1500;

export interface TextStats {
	words: number;
	characters: number;
	charactersNoSpaces: number;
	sentences: number;
	paragraphs: number;
	lines: number;
}

/** Spaces separate words; so does a long dash or a double hyphen written without spaces. */
export function countWords(text: string): number {
	return countWordRuns(text.replace(/—|--+/g, " "));
}

export function countText(text: string, mode: ParagraphMode = "line"): TextStats {
	const lengths = countLengths(text);
	return {
		words: countWords(text),
		characters: lengths.visible,
		charactersNoSpaces: lengths.visibleNoSpaces,
		sentences: splitSentences(text).length,
		paragraphs: countParagraphs(text, mode),
		lines: lengths.lines,
	};
}

/** A typed speed, or null when it is not a usable number of words a minute. */
export function parseSpeed(value: string): number | null {
	const speed = Number(value);
	return value.trim() !== "" && Number.isFinite(speed) && speed >= MIN_WPM && speed <= MAX_WPM ? speed : null;
}

/** Seconds needed for a number of words, rounded up. */
export function secondsFor(words: number, wpm: number): number {
	return Math.ceil((words / wpm) * 60);
}

export function formatSeconds(total: number): string {
	const hours = Math.floor(total / 3600);
	const minutes = Math.floor((total % 3600) / 60);
	const seconds = total % 60;
	if (hours > 0) return `${hours} h ${minutes} min`;
	if (minutes > 0) return `${minutes} min ${seconds} s`;
	return `${seconds} s`;
}
