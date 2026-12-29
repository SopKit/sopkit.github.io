/** Business name ideas put together from word lists. Nothing here is checked against any register. */

import { seededRandom, shuffled } from "@/lib/writers/pick-lists";

export type NameKind = "food" | "shop" | "service" | "software" | "studio" | "trade";
export type NameFeel = "warm" | "plain" | "formal" | "modern";

export const NAME_KINDS: { value: NameKind; label: string }[] = [
	{ value: "food", label: "Food and drink" },
	{ value: "shop", label: "Shop or online store" },
	{ value: "service", label: "Service or consulting" },
	{ value: "software", label: "Software or app" },
	{ value: "studio", label: "Design, media or craft" },
	{ value: "trade", label: "Repairs and building" },
];

export const NAME_FEELS: { value: NameFeel; label: string }[] = [
	{ value: "warm", label: "Warm" },
	{ value: "plain", label: "Plain" },
	{ value: "formal", label: "Formal" },
	{ value: "modern", label: "Modern" },
];

const TRADE_WORDS: Record<NameKind, string[]> = {
	food: ["Kitchen", "Table", "Pantry", "Larder", "Oven", "Cafe", "Bar", "Eatery"],
	shop: ["Store", "Market", "Goods", "Supply", "Corner", "Bazaar", "Depot", "House"],
	service: ["Partners", "Associates", "Services", "Group", "Advisors", "Office", "Desk", "Bureau"],
	software: ["Desk", "Base", "Kit", "Cloud", "Board", "Tools", "Hub", "Dock"],
	studio: ["Studio", "Atelier", "Workshop", "Collective", "Press", "Room", "Makers", "Company"],
	trade: ["Repairs", "Builders", "Fitters", "Tools", "Contractors", "Yard", "Workshop", "Crew"],
};

const FEEL_WORDS: Record<NameFeel, { describing: string[]; image: string[] }> = {
	warm: { describing: ["Sunny", "Little", "Happy", "Golden", "Homely", "Merry", "Gentle", "Kind"], image: ["Nest", "Lane", "Garden", "Acorn", "Lantern", "Porch", "Robin", "Willow"] },
	plain: { describing: ["Good", "True", "Daily", "Open", "Honest", "Simple", "Local", "Steady"], image: ["Point", "Line", "Field", "Block", "Yard", "Mark", "Post", "Mill"] },
	formal: { describing: ["Royal", "Grand", "Prime", "Sterling", "Noble", "Classic", "Premier", "Central"], image: ["Crest", "Harbour", "Bridge", "Court", "Stone", "Summit", "Oak", "Tower"] },
	modern: { describing: ["Swift", "Bright", "Bold", "Clear", "Sharp", "Smart", "Fresh", "Next"], image: ["Loop", "Grid", "Pulse", "Orbit", "Spark", "Pixel", "Nova", "Shift"] },
};

const ENDINGS = ["ista", "ora", "ery", "io", "ly", "ino", "ify", "ella"];

export interface NameInput {
	word: string;
	owner: string;
	place: string;
	kind: NameKind;
	feel: NameFeel;
	/** Longest name wanted, counting letters and digits only. */
	maxLetters: number;
	/** Set number: each one is a new selection. */
	set: number;
}

export interface NameGroup {
	title: string;
	names: string[];
}

export const PER_GROUP = 6;

/** Trim, drop symbols that do not belong in a name and give each word a capital letter. Existing capitals stay. */
export function titled(text: string): string {
	return text
		.normalize("NFC")
		.replace(/[^\p{L}\p{M}\p{N}'’\- ]+/gu, " ")
		.trim()
		.split(/\s+/)
		.filter(Boolean)
		.map((word) => word.charAt(0).toLocaleUpperCase("en") + word.slice(1))
		.join(" ");
}

export const letterCount = (name: string) => [...name.replace(/[^\p{L}\p{N}]/gu, "")].length;

/** Same letter three times in a row, as in "Glasssmith". */
const hasTripleLetter = (name: string) => /(.)\1\1/iu.test(name);

const hasRepeatedWord = (name: string) => {
	const words = name.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((word) => word.length > 2);
	return new Set(words).size !== words.length;
};

const possessive = (name: string) => (/s$/i.test(name) ? `${name}'` : `${name}'s`);

/** "Coffee" + "ista": the closing vowels go, then the ending is added. Empty when too little is left. */
export function coined(word: string, ending: string): string {
	if (!/^[A-Za-z]{4,}$/.test(word)) return "";
	const stem = word.replace(/[aeiouy]+$/i, "");
	if (stem.length < 3) return "";
	return stem + ending;
}

export function businessNames(input: NameInput): NameGroup[] {
	const word = titled(input.word);
	if (!word) return [];
	const random = seededRandom(input.set + 1);
	const trade = shuffled(TRADE_WORDS[input.kind], random);
	const { describing, image } = FEEL_WORDS[input.feel];
	const adjectives = shuffled(describing, random);
	const images = shuffled(image, random);
	const endings = shuffled(ENDINGS, random);
	const owner = titled(input.owner);
	const place = titled(input.place);
	const first = word.split(" ")[0];
	const joined = word.replace(/ /g, "");
	const base = joined.length <= 12 ? joined : first;
	const seen = new Set<string>();
	const group = (title: string, names: string[]): NameGroup => {
		const kept: string[] = [];
		for (const name of names) {
			const key = name.toLowerCase();
			if (kept.length === PER_GROUP) break;
			if (!name || seen.has(key) || letterCount(name) > input.maxLetters || hasTripleLetter(name) || hasRepeatedWord(name)) continue;
			seen.add(key);
			kept.push(name);
		}
		return { title, names: kept };
	};
	const groups = [
		group(
			"Says what you do",
			trade.flatMap((t, i) => [i % 3 === 2 ? `The ${word} ${t}` : `${word} ${t}`, i % 2 ? `${adjectives[i]} ${word}` : `${adjectives[i]} ${word} ${t}`]),
		),
		group("Your word and an image", images.flatMap((pic, i) => [i % 2 ? `${word} & ${pic}` : `${pic} ${word}`, i % 2 ? `${pic} ${trade[i]}` : `${word} ${pic}`])),
		group("Two words written as one", images.flatMap((pic, i) => (i % 2 ? [pic + base.toLowerCase()] : [base + pic.toLowerCase()]))),
		group("Coined from your word", endings.map((ending) => coined(first, ending))),
	];
	if (owner) groups.push(group("With your name", [`${possessive(owner)} ${word}`, ...trade.flatMap((t, i) => (i % 2 ? [`${possessive(owner)} ${word} ${t}`] : [`${owner} ${word}`, `${owner} ${t}`])), `${owner} & Co`]));
	if (place) groups.push(group("With your place", [`${place} ${word}`, `${word} of ${place}`, ...trade.map((t, i) => (i % 2 ? `${place} ${t}` : `${place} ${word} ${t}`))]));
	return groups.filter((g) => g.names.length > 0);
}
