/** Upside-down and struck-through text. Works on whole characters, so accents, Hindi and emoji stay in one piece. */

import { splitGraphemes } from "./platform-length";

const TURNED: Record<string, string> = {
	a: "ɐ", b: "q", c: "ɔ", d: "p", e: "ǝ", f: "ɟ", g: "ƃ", h: "ɥ", i: "ᴉ", j: "ɾ", k: "ʞ", l: "l", m: "ɯ", n: "u", o: "o", p: "d", q: "b",
	r: "ɹ", s: "s", t: "ʇ", u: "n", v: "ʌ", w: "ʍ", x: "x", y: "ʎ", z: "z",
	A: "∀", C: "Ɔ", E: "Ǝ", F: "Ⅎ", G: "⅁", H: "H", I: "I", L: "⅂", M: "W", N: "N", O: "O", P: "Ԁ", S: "S", T: "⊥", U: "∩", V: "Λ", W: "M", X: "X", Y: "⅄", Z: "Z",
	"0": "0", "1": "Ɩ", "2": "ᄅ", "3": "Ɛ", "4": "ㄣ", "5": "ϛ", "6": "9", "7": "ㄥ", "8": "8", "9": "6",
	".": "˙", ",": "‘", "'": ",", "’": ",", '"': "„", "?": "¿", "!": "¡", "¿": "?", "¡": "!", "(": ")", ")": "(", "[": "]", "]": "[", "{": "}", "}": "{",
	"<": ">", ">": "<", "&": "⅋", _: "‾",
};

/** The way back: ǝ becomes e again when turned text is pasted in. */
const BACK: Record<string, string> = Object.fromEntries(Object.entries(TURNED).filter(([, sign]) => !(sign in TURNED)).reverse().map(([letter, sign]) => [sign, letter]));

export function characters(text: string): string[] {
	return splitGraphemes(text);
}

export interface TurnedText {
	text: string;
	/** Letters with no upside-down form, each once. */
	unchanged: string[];
}

/** B, D, J, K, Q and R have no turned capital in Unicode, so their small forms are used. */
function turn(character: string): string | null {
	const [base, ...marks] = Array.from(character.normalize("NFD"));
	const turned = TURNED[base] ?? BACK[base] ?? TURNED[base.toLowerCase()];
	return turned && (marks.length === 0 || /^\p{Script=Latin}$/u.test(base)) ? turned + marks.join("") : null;
}

export function turnUpsideDown(text: string, { smallLetters = false, keepLineOrder = false } = {}): TurnedText {
	const unchanged = new Set<string>();
	const lines = text.replace(/\r\n?/g, "\n").split("\n").map((line) =>
		characters(smallLetters ? line.toLowerCase() : line)
			.reverse()
			.map((character) => {
				const turned = turn(character);
				if (turned === null && /[\p{L}\p{N}]/u.test(character)) unchanged.add(character);
				return turned ?? character;
			})
			.join(""),
	);
	return { text: (keepLineOrder ? lines : lines.reverse()).join("\n"), unchanged: [...unchanged] };
}

export const LINE_STYLES: Record<string, string> = {
	"Strikethrough: a̶b̶c̶": "\u0336",
	"Slashed: a̷b̷c̷": "\u0337",
	"Underline: a̲b̲c̲": "\u0332",
	"Double underline: a̳b̳c̳": "\u0333",
};

/** Adds a combining line after every visible character. */
export function lineThrough(text: string, mark: string, skipSpaces: boolean): string {
	return characters(text).map((character) => (/^[\r\n\t]/.test(character) || (skipSpaces && /^\s/.test(character)) ? character : character + mark)).join("");
}
