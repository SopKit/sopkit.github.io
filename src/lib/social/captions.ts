/** Instagram captions laid out from what the visitor says about the picture. Fixed patterns, no language model. */
import { splitGraphemes } from "@/lib/text/platform-length";
import { sentence } from "@/lib/writers/draft";
import { toHashtag } from "@/lib/writers/hashtags";
import { INSTAGRAM_HASHTAGS } from "./limits";

export interface CaptionInput {
	/** What the picture shows. */
	scene: string;
	/** What happened, or something the picture does not show. */
	detail: string;
	/** What you think about it. */
	thought: string;
	place: string;
	question: string;
	action: string;
	emoji: string;
	hashtags: string;
}

export type CaptionSize = "short" | "long";

export interface Caption {
	id: string;
	name: string;
	size: CaptionSize;
	text: string;
	length: number;
}

type Values = Record<"scene" | "detail" | "thought" | "question" | "action" | "place" | "emoji", string>;
interface Pattern {
	id: string;
	name: string;
	size: CaptionSize;
	uses: (keyof Values)[];
	write: (v: Values) => string;
}

const small = (text: string) => (/^\p{Lu}\p{Ll}/u.test(text) && !/^I['’\s]/.test(text) ? text.charAt(0).toLowerCase() + text.slice(1) : text);
const paragraphs = (...parts: string[]) => parts.filter(Boolean).join("\n\n");
const withEmoji = (text: string, emoji: string) => (emoji ? `${text} ${emoji}` : text);

const PATTERNS: Pattern[] = [
	{ id: "plain", name: "Just the scene", size: "short", uses: ["scene"], write: (v) => withEmoji(v.scene, v.emoji) },
	{ id: "currently", name: "Currently", size: "short", uses: ["scene"], write: (v) => withEmoji(`Currently: ${small(v.scene)}`, v.emoji) },
	{ id: "pov", name: "POV", size: "short", uses: ["scene"], write: (v) => withEmoji(`POV: ${small(v.scene)}`, v.emoji) },
	{ id: "thought", name: "Only the thought", size: "short", uses: ["thought"], write: (v) => withEmoji(v.thought, v.emoji) },
	{ id: "note", name: "Note to self", size: "short", uses: ["thought"], write: (v) => withEmoji(`Note to self: ${small(v.thought)}`, v.emoji) },
	{ id: "place", name: "Place first", size: "short", uses: ["scene", "place"], write: (v) => withEmoji(`${v.place}. ${v.scene}`, v.emoji) },
	{ id: "story", name: "Small story", size: "long", uses: ["scene", "detail"], write: (v) => paragraphs(withEmoji(v.scene, v.emoji), v.detail, v.thought, v.question, v.action) },
	{ id: "unseen", name: "What you do not see", size: "long", uses: ["scene", "detail"], write: (v) => paragraphs(`What you see: ${small(v.scene)}\nWhat you do not see: ${small(v.detail)}`, withEmoji(v.thought, v.thought ? v.emoji : ""), v.question, v.action) },
	{ id: "backwards", name: "Ending first", size: "long", uses: ["scene", "detail", "thought"], write: (v) => paragraphs(v.thought, `${v.detail} And then this: ${small(v.scene)}`, v.question, v.action) },
	{ id: "question", name: "Question first", size: "long", uses: ["scene", "question"], write: (v) => paragraphs(withEmoji(v.question, v.emoji), [v.scene, v.detail].filter(Boolean).join(" "), v.thought, v.action) },
	{ id: "action", name: "News or offer", size: "long", uses: ["scene", "action"], write: (v) => paragraphs(withEmoji(v.scene, v.emoji), v.action, v.detail, v.place ? `Where: ${v.place}` : "") },
];

export function captionTags(value: string): string[] {
	const tags = new Map<string, string>();
	for (const part of value.split(/[,;\n]+/).flatMap((item) => (item.includes("#") ? item.split(/(?=#)/) : [item]))) {
		const tag = toHashtag(part);
		if (tag && !tags.has(tag.toLowerCase())) tags.set(tag.toLowerCase(), tag);
	}
	return [...tags.values()];
}

export function buildCaptions(input: CaptionInput): Caption[] {
	const values: Values = {
		scene: sentence(input.scene),
		detail: sentence(input.detail),
		thought: sentence(input.thought),
		question: input.question.trim() ? sentence(input.question).replace(/\.$/, "?") : "",
		action: sentence(input.action),
		place: input.place.trim().replace(/[.,;]+$/, ""),
		emoji: input.emoji.trim(),
	};
	const tags = captionTags(input.hashtags).slice(0, INSTAGRAM_HASHTAGS).join(" ");
	return PATTERNS.filter((pattern) => pattern.uses.every((key) => values[key])).map(({ id, name, size, write }) => {
		const text = paragraphs(write(values), tags);
		return { id, name, size, text, length: splitGraphemes(text).length };
	});
}
