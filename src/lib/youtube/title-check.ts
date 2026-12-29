/** Checks on one YouTube title. Limits: https://support.google.com/youtube/answer/57407 */
import { toSentenceCase } from "@/lib/text/case";
import { splitGraphemes } from "@/lib/text/platform-length";
import { toTitle } from "@/lib/text/title-style";
import { TITLE_LIMIT, videoTitleCase } from "./title-ideas";

export interface TitleCheck {
	length: number;
	left: number;
	words: number;
	/** Longer when counted in 16-bit units, as web forms do. Only differs for emoji and rare characters. */
	units: number;
	problems: string[];
	notes: string[];
}

export function checkTitle(title: string): TitleCheck {
	const text = title.trim();
	const length = splitGraphemes(text).length;
	const units = text.length;
	const problems: string[] = [];
	const notes: string[] = [];
	if (length > TITLE_LIMIT) problems.push(`${length - TITLE_LIMIT} over the limit. YouTube does not save a title of more than ${TITLE_LIMIT} characters.`);
	if (/[<>]/.test(text)) problems.push("YouTube does not accept < or > in a title.");
	if (length <= TITLE_LIMIT && units > TITLE_LIMIT) notes.push(`Emoji can count as more than one: in the units a web form uses this title has ${units}. Shorten it if YouTube refuses it.`);
	if (/\n/.test(text)) problems.push("A title is one line. Remove the line break.");
	const letters = text.match(/\p{L}/gu) ?? [];
	const capitals = text.match(/\p{Lu}/gu) ?? [];
	if (letters.length > 12 && capitals.length === letters.length) notes.push("The whole title is in capitals. Pick one word to stress instead.");
	const hashtags = text.match(/#[\p{L}\p{N}_]+/gu) ?? [];
	if (hashtags.length > 0) notes.push(`${hashtags.length === 1 ? "The hashtag uses" : "The hashtags use"} up title space. They also work in the description.`);
	if (/\s{2,}/.test(text)) notes.push("There are two spaces in a row.");
	return { length, left: TITLE_LIMIT - length, words: text ? text.split(/\s+/).length : 0, units, problems, notes };
}

export interface TitleVersion {
	name: string;
	text: string;
}

export function titleVersions(title: string): TitleVersion[] {
	const text = title.trim().replace(/\s+/g, " ");
	if (!text) return [];
	return [
		{ name: "Title Case (AP style)", text: videoTitleCase(text) },
		{ name: "Sentence case", text: toSentenceCase(text) },
		{ name: "Capital On Every Word", text: toTitle(text, "every") },
		{ name: "ALL CAPITALS", text: text.toUpperCase() },
		{ name: "all small letters", text: text.toLowerCase() },
	];
}
