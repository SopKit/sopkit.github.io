/** Spacing and hashtags in a caption. */
import { findHashtags } from "./limits";

/** Empty to look at, but an app does not see it as an empty line. */
export const BLANK = "\u2800";
const BLANK_LINE = /^[\s\u2800\u200B\u2060\u3164\u00AD.·•_-]*$/u;

export type TagPlace = "stay" | "end" | "remove";
export type GapSize = "keep" | "one";

export interface SpacingOptions {
	/** Put an invisible character on every empty line. */
	fill: boolean;
	gaps: GapSize;
	tags: TagPlace;
	/** Break after every sentence, with an empty line in between. */
	splitSentences: boolean;
}

const isBlankLine = (line: string) => /^[\s\u2800\u200B\u2060\u3164\u00AD]*$/u.test(line);

/** Lines that hold only dots or dashes were put there to force a gap. */
const isSpacer = (line: string) => line.trim() !== "" && line.trim().length <= 3 && BLANK_LINE.test(line);

export function formatCaption(text: string, { fill, gaps, tags, splitSentences }: SpacingOptions): string {
	let source = text.replace(/\r\n?/g, "\n");
	const found = tags === "stay" ? [] : [...new Set(findHashtags(source))];
	if (found.length > 0) {
		// Only take out hashtags that stand in a row; one used as a word inside a sentence would leave a hole.
		source = source
			.split("\n")
			.map((line) => {
				const rest = line.replace(/(?:^|\s)(?:#[\p{L}\p{M}\p{N}_]+[\s,]*)+$/u, "");
				return rest === line ? line : rest;
			})
			.join("\n");
	}
	const stillInside = new Set(findHashtags(source));
	const moved = found.filter((tag) => !stillInside.has(tag));

	const lines: string[] = [];
	for (const raw of source.split("\n")) {
		const line = isBlankLine(raw) || isSpacer(raw) ? "" : raw.trim();
		if (line === "" && gaps === "one" && lines[lines.length - 1] === "") continue;
		lines.push(line);
	}
	while (lines[0] === "") lines.shift();
	while (lines[lines.length - 1] === "") lines.pop();

	let result = lines.join("\n");
	if (splitSentences) {
		result = result.replace(/([.!?।…]["'”’)]*(?:\s*\p{Extended_Pictographic}\uFE0F?)?) +(?=[\p{Lu}\p{Lo}\p{N}"'“‘(])/gu, "$1\n\n");
	}
	if (tags === "end" && moved.length > 0) result = [result, moved.join(" ")].filter(Boolean).join("\n\n");
	return fill ? result.replace(/\n(?=\n)/g, `\n${BLANK}`) : result;
}

/** Things that make an app drop a line break. */
export function spacingFaults(text: string): string[] {
	const lines = text.replace(/\r\n?/g, "\n").split("\n");
	const trailing = lines.filter((line) => /\S[^\S\n]+$/u.test(line)).length;
	const spaced = lines.filter((line) => line !== "" && /^[^\S\n]+$/u.test(line)).length;
	const faults: string[] = [];
	if (trailing) faults.push(`${trailing} ${trailing === 1 ? "line ends" : "lines end"} in a space`);
	if (spaced) faults.push(`${spaced} empty ${spaced === 1 ? "line holds" : "lines hold"} only spaces`);
	return faults;
}
