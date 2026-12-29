/** Placeholder text from the standard lorem ipsum passage. Same seed, same text. */

export type LoremUnit = "paragraphs" | "sentences" | "words" | "characters";

export interface LoremOptions {
	unit: LoremUnit;
	count: number;
	/** Begin with "Lorem ipsum dolor sit amet, consectetur adipiscing elit". */
	classicStart: boolean;
	/** Wrap each paragraph in <p> tags. */
	html: boolean;
	seed: number;
}

export const LOREM_LIMITS: Record<LoremUnit, number> = { paragraphs: 100, sentences: 500, words: 10_000, characters: 50_000 };

export const CLASSIC =
	"Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. " +
	"Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. " +
	"Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. " +
	"Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.";
const FIRST_SENTENCE = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";

const POOL = [...new Set(CLASSIC.toLowerCase().match(/[a-z]+/g) ?? [])];

/** Mulberry32: small, fast and repeatable. Placeholder text needs no secrecy. */
function random(seed: number): () => number {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function generateLorem({ unit, count, classicStart, html, seed }: LoremOptions): string {
	const next = random(seed);
	const between = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
	let last = "";
	const word = () => {
		let pick = last;
		while (pick === last) pick = POOL[between(0, POOL.length - 1)];
		last = pick;
		return pick;
	};
	const sentence = (length = between(6, 14)) => {
		const words = Array.from({ length }, word);
		if (length > 8) words[between(2, length - 4)] += ",";
		const text = words.join(" ");
		return `${text[0].toUpperCase()}${text.slice(1)}.`;
	};
	const sentences = (amount: number, first: boolean) =>
		Array.from({ length: amount }, (_, index) => (first && index === 0 ? FIRST_SENTENCE : sentence()));
	const wrap = (text: string) => (html ? `<p>${text}</p>` : text);

	if (unit === "paragraphs") {
		return Array.from({ length: count }, (_, index) =>
			wrap(sentences(between(4, 7), classicStart && index === 0).join(" ")),
		).join(html ? "\n" : "\n\n");
	}
	if (unit === "sentences") return wrap(sentences(count, classicStart).join(" "));

	if (unit === "words") {
		const words = classicStart ? CLASSIC.split(" ").slice(0, count) : [];
		while (words.length < count) words.push(...sentence().split(" "));
		words.length = count;
		return wrap(`${words.join(" ").replace(/[.,]$/, "")}.`);
	}
	let text = classicStart ? CLASSIC : sentence();
	while (text.length < count) text += ` ${sentence()}`;
	text = text.slice(0, count);
	// Exactly `count` characters, and never ending on a space that would be trimmed away.
	return wrap(text.endsWith(" ") ? `${text.slice(0, -1)}.` : text);
}
