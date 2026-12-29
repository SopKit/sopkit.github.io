/** Turns ranked phrases into a tag list for a blog, a video, a shop or a photo library. */

export type TagJoin = "space" | "hyphen" | "underscore" | "none";
export type TagLetters = "typed" | "lower" | "capitals";
export type TagSeparator = "comma" | "line" | "space";

const JOINERS: Record<TagJoin, string> = { space: " ", hyphen: "-", underscore: "_", none: "" };

/** One tag. Marks count as part of a letter, so Hindi, Arabic and accented words stay whole. */
export function formatTag(phrase: string, join: TagJoin, letters: TagLetters, prefix = ""): string {
	const words: string[] = phrase.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}\u200c\u200d'’+#]*/gu) ?? [];
	const styled = words.map((word) => {
		if (letters === "lower") return word.toLowerCase();
		if (letters === "capitals") {
			const [first, ...rest] = Array.from(word);
			return first.toUpperCase() + rest.join("");
		}
		return word;
	});
	const tag = styled.join(JOINERS[join]);
	return tag && prefix + tag;
}

export function joinTags(tags: string[], separator: TagSeparator): string {
	if (separator === "line") return tags.join("\n");
	if (separator === "comma") return tags.join(", ");
	// A space cannot separate tags that contain spaces, so those get quotation marks.
	return tags.map((tag) => (tag.includes(" ") ? `"${tag}"` : tag)).join(" ");
}

/** Tags after formatting, without repeats: "Data Set" and "data set" are one tag. */
export function uniqueTags(tags: string[]): string[] {
	const seen = new Set<string>();
	return tags.filter((tag) => {
		const key = tag.toLowerCase();
		if (!tag || seen.has(key)) return false;
		seen.add(key);
		return true;
	});
}
