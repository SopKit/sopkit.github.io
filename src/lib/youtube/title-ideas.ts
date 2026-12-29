/**
 * Title and thumbnail wording built from the visitor's own words. A fixed list of
 * sentence patterns: no language model and no data about what gets clicks.
 */
import { splitGraphemes } from "@/lib/text/platform-length";
import { toTitle } from "@/lib/text/title-style";

/** YouTube's limit: https://support.google.com/youtube/answer/57407 */
export const TITLE_LIMIT = 100;

export type VideoKind = "howto" | "story" | "list" | "review" | "explain";

export interface TitleInput {
	/** A thing, as it stands in a sentence: "sourdough bread", "a used bike". */
	topic: string;
	/** A verb phrase: "bake sourdough at home". */
	action: string;
	/** What people want to avoid: "a Dutch oven". */
	without: string;
	/** "beginners". */
	audience: string;
	/** "30 days". */
	time: string;
	/** "7". */
	count: string;
	/** "supermarket bread". */
	rival: string;
}

export interface TitleIdea {
	id: string;
	kind: VideoKind;
	title: string;
	/** Two to four words that add to the title instead of repeating it. */
	thumbnail: string;
	/** What the video has to contain for this title to be true. */
	needs: string;
	length: number;
}

type Values = Record<keyof TitleInput, string>;
interface Pattern {
	id: string;
	kind: VideoKind;
	uses: (keyof TitleInput)[];
	/** The time has to be this long for the sentence to make sense. */
	time?: "long" | "short";
	title: (v: Values) => string;
	thumbnail: (v: Values) => string;
	needs: string;
}

const PATTERNS: Pattern[] = [
	{ id: "how-to", kind: "howto", uses: ["action"], title: (v) => `How to ${v.action}`, thumbnail: () => "step by step", needs: "Every step, in order, with nothing left for a second video." },
	{ id: "how-to-without", kind: "howto", uses: ["action", "without"], title: (v) => `How to ${v.action} without ${v.without}`, thumbnail: (v) => `no ${bareNoun(v.without)}`, needs: "The result, made without the thing you name." },
	{ id: "how-to-time", kind: "howto", uses: ["action", "time"], title: (v) => `How to ${v.action} in ${v.time}`, thumbnail: (v) => `only ${v.time}`, needs: "Proof that the time is real, waiting included." },
	{ id: "how-to-audience", kind: "howto", uses: ["action", "audience"], title: (v) => `How to ${v.action}: a guide for ${v.audience}`, thumbnail: () => "start here", needs: "No step that assumes earlier knowledge." },
	{ id: "watch-before", kind: "howto", uses: ["action"], title: (v) => `Watch this before you ${v.action}`, thumbnail: () => "read this first", needs: "One thing that is hard to undo later." },
	{ id: "tried", kind: "story", uses: ["topic", "time"], time: "long", title: (v) => `I tried ${v.topic} for ${v.time}`, thumbnail: (v) => `after ${v.time}`, needs: "Footage from the start, the middle and the end." },
	{ id: "tried-every-day", kind: "story", uses: ["action", "time"], time: "long", title: (v) => `Learning to ${v.action} in ${v.time}: what happened`, thumbnail: () => "first try vs last", needs: "Your first attempt on camera, however bad." },
	{ id: "went-wrong", kind: "story", uses: ["topic"], title: (v) => `Everything that went wrong with my ${bareNoun(v.topic)}`, thumbnail: () => "it failed", needs: "The failure itself, and what you changed." },
	{ id: "would-do", kind: "story", uses: ["topic"], title: (v) => `${v.topic}: what I would do differently`, thumbnail: () => "my mistake", needs: "Decisions you regret, with the reason." },
	{ id: "mistakes", kind: "list", uses: ["topic", "count"], title: (v) => `${v.count} ${bareNoun(v.topic)} mistakes and how to fix them`, thumbnail: () => "stop doing this", needs: "A fix for each mistake, not only a warning." },
	{ id: "things", kind: "list", uses: ["topic", "count"], title: (v) => `${v.count} things nobody told me about ${v.topic}`, thumbnail: () => "I had no idea", needs: "Facts from your own experience, not from other lists." },
	{ id: "things-before", kind: "list", uses: ["action", "count"], title: (v) => `${v.count} things to know before you ${v.action}`, thumbnail: (v) => `number ${v.count} matters`, needs: "The strongest point placed where the thumbnail says it is." },
	{ id: "audience-tips", kind: "list", uses: ["topic", "audience", "count"], title: (v) => `${v.count} ${bareNoun(v.topic)} tips for ${v.audience}`, thumbnail: () => "easier than it looks", needs: "Tips this group can use on the same day." },
	{ id: "worth-it", kind: "review", uses: ["topic"], title: (v) => `Is ${v.topic} worth it?`, thumbnail: () => "yes or no?", needs: "A clear answer, and who should ignore it." },
	{ id: "versus", kind: "review", uses: ["topic", "rival"], title: (v) => `${v.topic} vs ${v.rival}: which one is better?`, thumbnail: () => "big difference", needs: "Both, tested the same way, side by side." },
	{ id: "instead", kind: "review", uses: ["topic", "rival"], title: (v) => `Why I choose ${v.topic} over ${v.rival}`, thumbnail: () => "I switched", needs: "What you lost by switching as well as what you won." },
	{ id: "after-time", kind: "review", uses: ["topic", "time"], time: "long", title: (v) => `${v.topic} after ${v.time}: an honest review`, thumbnail: () => "still good?", needs: "Wear, cost or results that only time could show." },
	{ id: "explained", kind: "explain", uses: ["topic"], title: (v) => `${v.topic}, explained simply`, thumbnail: () => "finally clear", needs: "One example that a newcomer can repeat to a friend." },
	{ id: "explained-time", kind: "explain", uses: ["topic", "time"], time: "short", title: (v) => `${v.topic} explained in ${v.time}`, thumbnail: (v) => `${v.time}. go.`, needs: "A running time that matches the title." },
	{ id: "why", kind: "explain", uses: ["topic", "without"], title: (v) => `Why ${v.topic} works without ${v.without}`, thumbnail: () => "here is why", needs: "The reason, shown and not only claimed." },
];

function clean(value: string): string {
	return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().replace(/[.,;:!]+$/u, "");
}

const isShortTime = (time: string) => /\b(?:sec|min|hour|hr)/i.test(time);

/** "a Dutch oven" becomes "Dutch oven". */
function bareNoun(value: string): string {
	return value.replace(/^(?:an?|the|any|your|my)\s+/i, "");
}

/** People often type "how to bake bread" or "to bake bread" into the action box. */
function cleanAction(value: string): string {
	const text = clean(value).replace(/^(?:how\s+)?to\s+/i, "");
	// A capital at the start of a phrase is typing habit; NASA and iPhone stay.
	return /^\p{Lu}\p{Ll}/u.test(text) ? text.charAt(0).toLowerCase() + text.slice(1) : text;
}

export const titleLength = (title: string) => splitGraphemes(title).length;

export interface TitleOptions {
	/** Title Case, or a capital at the start only. */
	titleCase: boolean;
	kind: VideoKind | "all";
}

/** AP title case, with the "vs" of a comparison kept small as on most video titles. */
export const videoTitleCase = (text: string) => toTitle(text, "ap").replace(/(?<=\S )Vs(?=\.? \S)/g, "vs");

const firstCapital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function buildTitles(input: TitleInput, { titleCase, kind }: TitleOptions): TitleIdea[] {
	const values: Values = {
		topic: clean(input.topic),
		action: cleanAction(input.action),
		without: clean(input.without).replace(/^without\s+/i, ""),
		audience: clean(input.audience).replace(/^for\s+/i, ""),
		time: clean(input.time).replace(/^in\s+/i, ""),
		count: clean(input.count),
		rival: clean(input.rival),
	};
	return PATTERNS.filter(
		(pattern) => (kind === "all" || pattern.kind === kind) && pattern.uses.every((key) => values[key]) && (!pattern.time || (pattern.time === "short") === isShortTime(values.time)),
	).map((pattern) => {
		const plain = pattern.title(values);
		const title = titleCase ? videoTitleCase(plain) : firstCapital(plain);
		return { id: pattern.id, kind: pattern.kind, title, thumbnail: pattern.thumbnail(values).toUpperCase(), needs: pattern.needs, length: titleLength(title) };
	});
}

/** The boxes still empty that would add the most ideas. */
export function emptyBoxes(input: TitleInput): (keyof TitleInput)[] {
	return (Object.keys(input) as (keyof TitleInput)[]).filter((key) => !input[key].trim());
}
