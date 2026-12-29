/**
 * Look-alike Unicode letters (bold, italic, script, small capitals, circled)
 * and the way back to plain text. Pure functions.
 *
 * Code points: https://www.unicode.org/charts/PDF/U1D400.pdf (Mathematical
 * Alphanumeric Symbols), U2100 (Letterlike), U2460 and U1F100 (Enclosed).
 */

export type StyleId =
	| "bold-serif" | "bold-sans" | "bold-italic-serif" | "bold-italic-sans" | "bold-script" | "bold-fraktur"
	| "italic-serif" | "italic-sans"
	| "script"
	| "small-caps" | "all-small-caps"
	| "circled" | "circled-black" | "squared" | "squared-black"
	| "fraktur" | "double-struck" | "monospace" | "wide";

interface StyleDefinition {
	name: string;
	/** Start of A to Z, a to z and 0 to 9. A missing entry has no letters of its own. */
	upper?: number;
	lower?: number;
	digits?: number;
	/** Letters that sit elsewhere in Unicode. */
	holes?: Record<string, string>;
	/** Only capitals exist, so small letters use them too. */
	capitalsOnly?: boolean;
}

const SMALL_CAPS = Array.from("ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ");

const STYLES: Record<StyleId, StyleDefinition> = {
	"bold-serif": { name: "Bold serif", upper: 0x1d400, lower: 0x1d41a, digits: 0x1d7ce },
	"bold-sans": { name: "Bold sans", upper: 0x1d5d4, lower: 0x1d5ee, digits: 0x1d7ec },
	"bold-italic-serif": { name: "Bold italic serif", upper: 0x1d468, lower: 0x1d482 },
	"bold-italic-sans": { name: "Bold italic sans", upper: 0x1d63c, lower: 0x1d656 },
	"bold-script": { name: "Bold script", upper: 0x1d4d0, lower: 0x1d4ea },
	"bold-fraktur": { name: "Bold blackletter", upper: 0x1d56c, lower: 0x1d586 },
	"italic-serif": { name: "Italic serif", upper: 0x1d434, lower: 0x1d44e, holes: { h: "ℎ" } },
	"italic-sans": { name: "Italic sans", upper: 0x1d608, lower: 0x1d622 },
	script: {
		name: "Script",
		upper: 0x1d49c,
		lower: 0x1d4b6,
		holes: { B: "ℬ", E: "ℰ", F: "ℱ", H: "ℋ", I: "ℐ", L: "ℒ", M: "ℳ", R: "ℛ", e: "ℯ", g: "ℊ", o: "ℴ" },
	},
	"small-caps": { name: "Small caps, capitals kept" },
	"all-small-caps": { name: "All small caps" },
	circled: { name: "Bubble outline", upper: 0x24b6, lower: 0x24d0, digits: 0x245f, holes: { "0": "⓪" } },
	"circled-black": { name: "Bubble filled", upper: 0x1f150, digits: 0x2775, holes: { "0": "⓿" }, capitalsOnly: true },
	squared: { name: "Square outline", upper: 0x1f130, capitalsOnly: true },
	"squared-black": { name: "Square filled", upper: 0x1f170, capitalsOnly: true },
	fraktur: { name: "Blackletter", upper: 0x1d504, lower: 0x1d51e, holes: { C: "ℭ", H: "ℌ", I: "ℑ", R: "ℜ", Z: "ℨ" } },
	"double-struck": {
		name: "Double-struck",
		upper: 0x1d538,
		lower: 0x1d552,
		digits: 0x1d7d8,
		holes: { C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ" },
	},
	monospace: { name: "Monospace", upper: 0x1d670, lower: 0x1d68a, digits: 0x1d7f6 },
	wide: { name: "Wide", upper: 0xff21, lower: 0xff41, digits: 0xff10 },
};

export const styleName = (id: StyleId) => STYLES[id].name;

export interface StyledText {
	text: string;
	/** Letters and digits that have no version in this style, each once. */
	unchanged: string[];
}

function styleCharacter(character: string, id: StyleId): string | null {
	const style = STYLES[id];
	if (id === "small-caps" || id === "all-small-caps") {
		if (/[a-z]/.test(character)) return SMALL_CAPS[character.charCodeAt(0) - 97];
		if (/[A-Z]/.test(character)) return id === "small-caps" ? character : SMALL_CAPS[character.charCodeAt(0) - 65];
		return null;
	}
	if (style.holes?.[character]) return style.holes[character];
	if (/[A-Z]/.test(character)) return style.upper ? String.fromCodePoint(style.upper + character.charCodeAt(0) - 65) : null;
	if (/[a-z]/.test(character)) {
		if (style.capitalsOnly && style.upper) return String.fromCodePoint(style.upper + character.charCodeAt(0) - 97);
		return style.lower ? String.fromCodePoint(style.lower + character.charCodeAt(0) - 97) : null;
	}
	if (/[0-9]/.test(character) && style.digits) return String.fromCodePoint(style.digits + Number(character));
	return null;
}

/**
 * Swaps letters for their styled look-alikes. An accented letter becomes the
 * styled letter plus a combining accent, because no ready-made pair exists.
 */
export function styleText(text: string, id: StyleId): StyledText {
	const unchanged = new Set<string>();
	let output = "";
	for (const character of text.normalize("NFC")) {
		const [base, ...marks] = Array.from(character.normalize("NFD"));
		const styled = styleCharacter(base, id);
		if (styled === null) {
			output += character;
			if (/[\p{L}\p{N}]/u.test(character)) unchanged.add(character);
		} else {
			output += styled + marks.join("");
		}
	}
	return { text: output, unchanged: [...unchanged] };
}

/* -------------------------------------------------------- back to plain text */

const PLAIN = new Map<string, string>();
SMALL_CAPS.forEach((letter, index) => {
	if (letter !== "x") PLAIN.set(letter, String.fromCharCode(97 + index));
});
for (const [styled, plain] of [["ꞯ", "q"], ["ғ", "f"], ["⓿", "0"], ["⓪", "0"]]) PLAIN.set(styled, plain);
for (let index = 0; index < 26; index++) {
	const letter = String.fromCharCode(65 + index);
	for (const start of [0x1f110, 0x1f130, 0x1f150, 0x1f170]) PLAIN.set(String.fromCodePoint(start + index), letter);
	PLAIN.set(String.fromCodePoint(0x249c + index), letter.toLowerCase());
}
for (let value = 1; value <= 20; value++) PLAIN.set(String.fromCodePoint(0x2473 + value), String(value));
for (let value = 1; value <= 10; value++) {
	PLAIN.set(String.fromCodePoint(0x2775 + value), String(value));
	PLAIN.set(String.fromCodePoint(0x24f4 + value), String(value));
	PLAIN.set(String.fromCodePoint(0x277f + value), String(value));
	PLAIN.set(String.fromCodePoint(0x2789 + value), String(value));
}
for (let value = 11; value <= 20; value++) PLAIN.set(String.fromCodePoint(0x24e0 + value), String(value));

/** Blocks whose characters are styled copies of ordinary letters and digits. */
const STYLED_BLOCK =
	/[\u{1D400}-\u{1D7FF}\u2102\u210A-\u2113\u2115\u2119-\u211D\u2124\u2128\u212C-\u212D\u212F-\u2131\u2133-\u2134\u2139\u2145-\u2149\u2460-\u249B\u24B6-\u24E9\uFF01-\uFF5E\u3000\u1D2C-\u1D6A\u1D78\u1D9B-\u1DBF\u02B0-\u02B8\u02E0-\u02E4\u2071\u207F\u2090-\u209C\u{1F100}-\u{1F10A}]/u;

/** Letters used by upside-down text generators. Several are ordinary letters seen the other way up. */
const TURNED: Record<string, string> = {
	ɐ: "a", q: "b", ɔ: "c", p: "d", ǝ: "e", ɟ: "f", ƃ: "g", ɓ: "g", ɥ: "h", ᴉ: "i", ı: "i", ɾ: "j", ſ: "j", ʞ: "k", l: "l", ן: "l", ɯ: "m", u: "n", o: "o",
	d: "p", b: "q", ɹ: "r", s: "s", ʇ: "t", n: "u", ʌ: "v", ʍ: "w", x: "x", ʎ: "y", z: "z", ʅ: "l",
	"∀": "A", Ɔ: "C", Ǝ: "E", Ⅎ: "F", "⅁": "G", "⅂": "L", W: "M", Ԁ: "P", "⊥": "T", "∩": "U", Λ: "V", M: "W", "⅄": "Y",
	"¿": "?", "¡": "!", "˙": ".", "‘": ",", "'": ",", "(": ")", ")": "(", "[": "]", "]": "[", "{": "}", "}": "{", "<": ">", ">": "<", "‾": "_", "⅋": "&",
	"Ɩ": "1", "ᄅ": "2", "Ɛ": "3", "ㄣ": "4", "ϛ": "5", "9": "6", "ㄥ": "7", "6": "9",
};
const ONLY_TURNED = /[ɐɔǝɟƃɥᴉɾʞɯɹʇʌʍʎ]/gu;

/** True when several letters exist only as upside-down forms. */
export function looksUpsideDown(text: string): boolean {
	const turned = text.match(ONLY_TURNED)?.length ?? 0;
	const letters = text.match(/\p{L}/gu)?.length ?? 0;
	return turned >= 3 && turned * 4 >= letters;
}

export interface PlainOptions {
	/** Remove strike-through, underline, enclosing marks and stacked "glitch" marks. */
	removeMarks?: boolean;
	/** Turn upside-down text the right way up: letters are swapped and each line is reversed. */
	turnOver?: boolean;
}

export interface PlainText {
	text: string;
	/** How many styled characters were swapped for plain ones. */
	letters: number;
	/** How many combining marks were removed. */
	marks: number;
	/** Each styled character found with its plain form, in order of appearance. */
	pairs: { from: string; to: string }[];
}

const DRAWN_MARKS = /[\u0332-\u0338\u0305\u033F\u0333\u0347\u034F\u20D0-\u20F0]/gu;
const STACKED_MARKS = /(\p{L}|\p{N}|\s|\p{P})([\u0300-\u036F\u0489\u1AB0-\u1AFF\u1DC0-\u1DFF]{3,})/gu;

export function toPlainText(text: string, { removeMarks = true, turnOver = false }: PlainOptions = {}): PlainText {
	const pairs = new Map<string, string>();
	let letters = 0;
	let marks = 0;
	let output = "";
	for (const character of text) {
		const plain = PLAIN.get(character) ?? (STYLED_BLOCK.test(character) ? character.normalize("NFKC") : character);
		if (plain !== character) {
			letters++;
			pairs.set(character, plain);
		}
		output += plain;
	}
	// 🅰️ and 🅱️ carry an emoji selector that a plain letter does not need.
	output = output.replace(/(?<=[A-Za-z])\uFE0F/gu, "");
	if (removeMarks) {
		const drop = (match: string) => {
			marks += Array.from(match).length;
			return "";
		};
		output = output
			.replace(STACKED_MARKS, (_, base: string, stack: string) => base + drop(stack))
			.replace(DRAWN_MARKS, drop);
	}
	if (turnOver) {
		output = output
			.split("\n")
			.map((line) => Array.from(line).reverse().map((character) => {
				const plain = TURNED[character] ?? character;
				if (plain !== character) letters++;
				return plain;
			}).join(""))
			.join("\n");
	}
	// Accents left loose by a generator join their letter again: e + ´ is é.
	return { text: output.normalize("NFC"), letters, marks, pairs: [...pairs].map(([from, to]) => ({ from, to })) };
}
