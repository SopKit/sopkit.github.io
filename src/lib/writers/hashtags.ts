/**
 * Hashtags built from the visitor's own words. There is no popularity or trend
 * data here: ranking uses only how often and how early a word appears in the text.
 */

export type TagCase = "capitals" | "lower";
export type Platform = "instagram" | "tiktok" | "youtube" | "linkedin" | "x";

export interface PlatformRule {
	id: Platform;
	name: string;
	/** Most tags that still count, when the platform has said so. */
	max: number | null;
	/** How many this tool selects to begin with. */
	pick: number;
	note: string;
}

export const PLATFORMS: PlatformRule[] = [
	{ id: "instagram", name: "Instagram", max: 5, pick: 5, note: "Instagram has allowed 5 hashtags per post or reel since December 2025." },
	{ id: "tiktok", name: "TikTok", max: 5, pick: 5, note: "TikTok stops at 5 hashtags in a caption on most accounts." },
	{ id: "youtube", name: "YouTube", max: 60, pick: 3, note: "YouTube shows up to 3 by the title and ignores all of them if there are more than 60." },
	{ id: "linkedin", name: "LinkedIn", max: null, pick: 3, note: "LinkedIn sets no limit that matters here. Three at the end of a post stay readable." },
	{ id: "x", name: "X", max: null, pick: 2, note: "On X every hashtag uses up part of the post length, so two is plenty." },
];

const STOP = new Set(
	(
		"a about above after again against all almost also am an and any are around as at away back be became because been before being below between both but by came can cannot come could did do does doing done down during each either else ever every few first for from further get gets getting give go goes going gone got had has have having he her here hers him his how i if in into is it its itself just keep know last less let lets like little look lot made make makes making many may me might more most much must my need never new no nor not now of off often on once one only or other our ours out over own per please put quite rather really right said same say says see she should since so some something still such take than thank thanks that the their them then there these they thing things this those though through time to today together too took try two under until up us use used using very want was way we well went were what when where whether which while who whom why will with within without would yes yet you your yours " +
		"past across along behind beside onto toward towards per via still already soon later finally mostly only maybe perhaps one two three four five six seven eight nine ten twenty hundred thousand day days week weeks month months year years hour hours minute minutes morning afternoon evening monday tuesday wednesday thursday friday saturday sunday tomorrow yesterday lot lots bit start starts started bring brings " +
		"don't doesn't didn't isn't aren't wasn't weren't won't can't couldn't wouldn't shouldn't i'm i've i'll i'd you're you've you'll we're we've we'll they're it's that's there's here's what's let's he's she's"
	).split(" "),
);

/** Letters, marks and digits only, so Hindi vowel signs and accents survive. */
const WORD = /[\p{L}\p{N}][\p{L}\p{M}\p{N}'’]*/gu;
/** The same, but "loose-leash" stays one unit while phrases are being found. */
const UNIT = /[\p{L}\p{N}][\p{L}\p{M}\p{N}'’]*(?:-[\p{L}\p{N}][\p{L}\p{M}\p{N}'’]*)*/gu;

function tidyWord(word: string): string {
	return word.replace(/['’]s$/iu, "").replace(/['’]/gu, "");
}

function capital(word: string): string {
	const [first = "", ...rest] = Array.from(word);
	// Keep words the writer already styled, such as iPhone or NASA.
	return /\p{Lu}/u.test(rest.join("")) ? word : first.toUpperCase() + rest.join("");
}

/** Turn a phrase into one hashtag, or "" when nothing usable is left. */
export function toHashtag(phrase: string, style: TagCase = "capitals"): string {
	const words = (phrase.replace(/^#+/, "").replace(/_/g, " ").match(WORD) ?? []).map((word) => word.replace(/['’]/gu, ""));
	const joined = style === "lower" ? words.join("").toLowerCase() : words.map(capital).join("");
	// Platforms do not link a tag made only of digits.
	return joined && /\p{L}/u.test(joined) ? `#${joined}` : "";
}

export interface RankedPhrase {
	phrase: string;
	uses: number;
	source: "hashtag" | "phrase" | "word";
}

/** Phrases and words from a caption or article, most useful first. */
export function phrasesFromText(text: string, max = 24): RankedPhrase[] {
	const source = text.replace(/https?:\/\/\S+|www\.\S+|\S+@\S+\.\S+|(^|\s)@[\p{L}\p{N}_.]+/gu, " . ");
	const found = new Map<string, RankedPhrase & { first: number; score: number }>();
	let position = 0;
	const add = (phrase: string, kind: RankedPhrase["source"], weight: number, at: number) => {
		const key = phrase.toLowerCase();
		const known = found.get(key);
		if (known) {
			known.uses += 1;
			known.score += weight;
			if (/\p{Lu}/u.test(phrase.slice(1)) && !/\p{Lu}/u.test(known.phrase.slice(1))) known.phrase = phrase;
		} else {
			found.set(key, { phrase, uses: 1, source: kind, score: weight, first: at });
		}
	};

	const withoutTags = source.replace(/#([\p{L}\p{N}_][\p{L}\p{M}\p{N}_]*)/gu, (_all, tag: string) => {
		if (/\p{L}/u.test(tag)) add(tag, "hashtag", 100, position++);
		return " . ";
	});

	for (const clause of withoutTags.split(/[.!?,;:()"“”\n\r|/•–—]+/u)) {
		const words = clause.match(UNIT) ?? [];
		let previous: string | null = null;
		words.forEach((raw, index) => {
			const word = tidyWord(raw);
			position += 1;
			const usable = word.length > 2 && !STOP.has(raw.toLowerCase().replace(/’/g, "'")) && /\p{L}/u.test(word) && !/^\p{Ll}{3,}ly$/u.test(word);
			if (!usable) {
				previous = null;
				return;
			}
			const named = index > 0 && /^\p{Lu}/u.test(word) ? 1 : 0;
			add(word, "word", 1 + named, position);
			if (previous) add(`${previous} ${word}`, "phrase", 1.4 + named, position);
			previous = word;
		});
	}

	const ranked = [...found.values()].sort((a, b) => b.score - a.score || a.first - b.first);
	// A phrase says everything its single words say, so drop words used only inside a chosen phrase.
	const kept: typeof ranked = [];
	for (const item of ranked) {
		if (item.source === "word") {
			const inside = kept.some((other) => other.source === "phrase" && other.uses >= item.uses && other.phrase.toLowerCase().split(" ").includes(item.phrase.toLowerCase()));
			if (inside) continue;
		}
		kept.push(item);
		if (kept.length >= max) break;
	}
	return kept.map(({ phrase, uses, source: kind }) => ({ phrase, uses, source: kind }));
}

export interface TopicInput {
	topic: string;
	audience: string;
	place: string;
	brand: string;
	format: PostFormat;
}

export type PostFormat = "general" | "tips" | "howto" | "behind" | "event" | "offer" | "review";

const FORMAT_WORDS: Record<PostFormat, string[]> = {
	general: [],
	tips: ["tips", "advice"],
	howto: ["tutorial", "for beginners"],
	behind: ["behind the scenes", "process"],
	event: ["event", "workshop"],
	offer: ["sale", "shop"],
	review: ["review", "tested"],
};

/** Tags combined from a topic, an audience, a place and a brand. */
export function phrasesFromTopic(input: TopicInput): string[] {
	const list = (value: string) => value.split(/[,;\n]+/).map((part) => part.replace(/\s+/g, " ").trim()).filter(Boolean);
	const topics = list(input.topic);
	const audiences = list(input.audience);
	const places = list(input.place);
	const out: string[] = [];
	const add = (phrase: string) => {
		const tag = toHashtag(phrase, "lower");
		if (tag && !out.some((existing) => toHashtag(existing, "lower") === tag)) out.push(phrase);
	};
	list(input.brand).forEach(add);
	for (const topic of topics) {
		places.forEach((place) => add(`${place} ${topic}`));
		add(topic);
		FORMAT_WORDS[input.format].forEach((word) => add(`${topic} ${word}`));
		audiences.forEach((who) => add(`${topic} for ${who}`));
		places.forEach((place) => add(`${topic} in ${place}`));
	}
	audiences.forEach((who) => {
		add(who);
		places.forEach((place) => add(`${place} ${who}`));
	});
	places.forEach(add);
	return out;
}
