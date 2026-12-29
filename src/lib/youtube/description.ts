/**
 * Puts a video description together from the visitor's own parts and checks it.
 *
 * Length 5,000: https://support.google.com/youtube/answer/57407
 * Chapters: https://support.google.com/youtube/answer/9884579 (first at 0:00, at least three, 10 seconds or longer)
 * Hashtags: https://support.google.com/youtube/answer/6390658 (three by the title, more than 60 are all ignored)
 */
import { splitGraphemes } from "@/lib/text/platform-length";
import { toHashtag } from "@/lib/writers/hashtags";
import { formatTime, parseTime } from "./links";

export const DESCRIPTION_LIMIT = 5000;
const CHAPTER_SECONDS = 10;
const MAX_HASHTAGS = 60;

export interface DescriptionInput {
	summary: string;
	/** One per line: "0:00 Intro". */
	chapters: string;
	/** One per line: "Recipe: https://example.com". */
	links: string;
	about: string;
	credits: string;
	/** Words or tags separated by commas or lines. */
	hashtags: string;
	/** Adds a line saying some links earn money. */
	affiliate: boolean;
}

export interface Chapter {
	seconds: number;
	title: string;
}

const lines = (value: string) =>
	value
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter(Boolean);

export function readChapters(value: string): { chapters: Chapter[]; unread: string[] } {
	const chapters: Chapter[] = [];
	const unread: string[] = [];
	for (const line of lines(value)) {
		const match = /^[([]?(\d{1,3}(?::\d{1,2}){1,2})[)\]]?\s*[-–—:|]?\s*(.*)$/u.exec(line);
		const seconds = match ? parseTime(match[1]) : null;
		if (!match || seconds === null || !match[2]) unread.push(line);
		else chapters.push({ seconds, title: match[2] });
	}
	return { chapters, unread };
}

/** Why YouTube would not show these times as chapters. Empty when it would. */
export function chapterProblems({ chapters, unread }: ReturnType<typeof readChapters>): string[] {
	if (chapters.length === 0 && unread.length === 0) return [];
	const problems = unread.map((line) => `This chapter line needs a time and a name, such as 2:15 First test: ${line}`);
	if (chapters.length > 0 && chapters[0].seconds !== 0) problems.push("The first chapter has to start at 0:00.");
	if (chapters.length < 3) problems.push(`YouTube needs at least three chapters. You have ${chapters.length}.`);
	chapters.forEach((chapter, index) => {
		const next = chapters[index + 1];
		if (!next) return;
		if (next.seconds <= chapter.seconds) problems.push(`${formatTime(next.seconds)} comes after ${formatTime(chapter.seconds)} in your list. Put the times in order.`);
		else if (next.seconds - chapter.seconds < CHAPTER_SECONDS) problems.push(`The chapter at ${formatTime(chapter.seconds)} is shorter than ${CHAPTER_SECONDS} seconds.`);
	});
	return problems;
}

export function readHashtags(value: string): string[] {
	const seen = new Map<string, string>();
	for (const part of value.split(/[,;\n]+/).flatMap((item) => (item.includes("#") ? item.split(/(?=#)/) : [item]))) {
		const tag = toHashtag(part);
		if (tag && !seen.has(tag.toLowerCase())) seen.set(tag.toLowerCase(), tag);
	}
	return [...seen.values()];
}

export function buildDescription(input: DescriptionInput): string {
	const { chapters } = readChapters(input.chapters);
	const tags = readHashtags(input.hashtags);
	const links = lines(input.links);
	const blocks = [
		input.summary.trim(),
		chapters.length ? ["Chapters", ...chapters.map((chapter) => `${formatTime(chapter.seconds)} ${chapter.title}`)].join("\n") : "",
		links.length ? ["Links", ...links].join("\n") + (input.affiliate ? "\nSome of these are affiliate links: if you buy through them I may earn a commission." : "") : "",
		input.about.trim(),
		input.credits.trim() ? `Credits\n${lines(input.credits).join("\n")}` : "",
		tags.join(" "),
	];
	return blocks.filter(Boolean).join("\n\n");
}

/** Checks on the finished text, the visitor's own edits included. */
export function checkDescription(text: string): string[] {
	const warnings: string[] = [];
	if (/[<>]/.test(text)) warnings.push("YouTube does not accept < or > in a description.");
	const tags = text.match(/(?<![\p{L}\p{N}_/])#[\p{L}\p{M}\p{N}_]+/gu) ?? [];
	if (tags.length > MAX_HASHTAGS) warnings.push(`${tags.length} hashtags. With more than ${MAX_HASHTAGS}, YouTube ignores every one of them.`);
	for (const [address] of text.matchAll(/(?<![\w/.@-])www\.\S+/gi)) warnings.push(`Write the address with https:// so it can be clicked: ${address}`);
	return warnings;
}

export const descriptionLength = (text: string) => splitGraphemes(text).length;
