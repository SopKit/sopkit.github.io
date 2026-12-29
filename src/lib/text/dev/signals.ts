/** Morse code after ITU-R M.1677-1, and the escape forms of Unicode characters. */

const LETTERS: Record<string, string> = {
	A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
	"0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
	".": ".-.-.-", ",": "--..--", ":": "---...", "?": "..--..", "'": ".----.", "-": "-....-", "/": "-..-.", "(": "-.--.", ")": "-.--.-", '"': ".-..-.", "=": "-...-", "+": ".-.-.", "@": ".--.-.",
	// Not in the ITU table, but in common use.
	"!": "-.-.--", "&": ".-...", ";": "-.-.-.", _: "..--.-", $: "...-..-",
};
/** Letters with their own code. Other accents are dropped before the search. */
const ACCENTED: Record<string, string> = { À: ".--.-", Å: ".--.-", Ä: ".-.-", Ç: "-.-..", É: "..-..", È: ".-..-", Ñ: "--.--", Ö: "---.", Ü: "..--", "’": ".----.", "“": ".-..-.", "”": ".-..-.", "–": "-....-", "—": "-....-" };
const BACK = new Map([...Object.entries(ACCENTED).filter(([key]) => /[ÀÄÇÉÈÑÖÜ]/.test(key)), ...Object.entries(LETTERS)].map(([letter, code]) => [code, letter]));

export function toMorse(input: string): { text: string; unknown: string[] } {
	const unknown = new Set<string>();
	const lines = input.normalize("NFC").toUpperCase().split(/\r?\n/).map((line) =>
		line
			.trim()
			.split(/\s+/)
			.map((word) =>
				Array.from(word)
					.map((char) => LETTERS[char] ?? ACCENTED[char] ?? LETTERS[char.normalize("NFD")[0]] ?? (unknown.add(char), ""))
					.filter(Boolean)
					.join(" "),
			)
			.filter(Boolean)
			.join(" / "),
	);
	return { text: lines.join("\n"), unknown: [...unknown] };
}

export function fromMorse(input: string): { text: string; unknown: string[] } {
	const unknown = new Set<string>();
	const lines = input
		.replace(/[·•∙]/g, ".")
		.replace(/[−–—‐‑_]/g, "-")
		.split(/\r?\n/)
		.map((line) =>
			line
				.trim()
				.split(/\s*[/|]\s*|\s{3,}/)
				.map((word) => word.split(/\s+/).filter(Boolean).map((code) => BACK.get(code) ?? (unknown.add(code), "?")).join(""))
				.join(" ")
				.trim(),
		);
	return { text: lines.join("\n"), unknown: [...unknown] };
}

export function morse(input: string, { mode }: { mode: string }) {
	const { text, unknown } = mode === "Encode" ? toMorse(input) : fromMorse(input);
	if (!text.trim()) throw new Error(mode === "Encode" ? "There is no letter, digit or sign in it that Morse code can send." : "Enter dots and dashes with a space between letters and a / between words.");
	const result = [{ name: mode === "Encode" ? "Morse code" : "Text", text }];
	if (unknown.length) result.push({ name: mode === "Encode" ? "Left out" : "Not a known code", text: unknown.join("  ") });
	return result;
}

export const ESCAPE_STYLES = ["JavaScript \\u{1F310}", "JSON and Java \\uD83C\\uDF10", "Python \\U0001F310", "CSS \\1F310", "HTML &#x1F310;", "U+1F310"];

function escapeChar(char: string, style: string): string {
	const code = char.codePointAt(0);
	const hex = code.toString(16).toUpperCase();
	const four = hex.padStart(4, "0");
	switch (style[0] === "J" ? style.slice(0, 5) : style.split(" ")[0]) {
		case "JavaS":
			return code > 0xffff ? `\\u{${hex}}` : `\\u${four}`;
		case "JSON ":
			return char.split("").map((unit) => `\\u${unit.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")}`).join("");
		case "Python":
			return code > 0xffff ? `\\U${hex.padStart(8, "0")}` : `\\u${four}`;
		case "CSS":
			return `\\${hex.padStart(6, "0")}`;
		case "HTML":
			return `&#x${hex};`;
		default:
			return `U+${four}`;
	}
}

export function escapeUnicode(input: string, { style, ascii }: { style: string; ascii: boolean }): string {
	const plus = style.startsWith("U+");
	const written = Array.from(input, (char) => (!ascii && char.charCodeAt(0) < 128 ? char : `${escapeChar(char, style)}${plus ? " " : ""}`)).join("");
	return plus ? written.trimEnd() : written;
}

/** Reads \u{…}, \uXXXX, \UXXXXXXXX, \xXX, U+XXXX, &#x…;, &#…; and the old %uXXXX in one text. */
/** CSS codes such as \\1F310 have no end mark and look like other backslash codes, so they are read only on request. */
export function unescapeUnicode(input: string, css = false): string {
	const one = (hex: string, all: string, radix = 16) => {
		const code = parseInt(hex, radix);
		if (code > 0x10ffff) throw new Error(`${all} is above U+10FFFF, the last Unicode character.`);
		return code > 0xffff ? String.fromCodePoint(code) : String.fromCharCode(code);
	};
	return (css ? input.replace(/\\([0-9a-fA-F]{1,6})(?:\r\n|\s)?/g, (all, hex) => one(hex, all.trim())) : input)
		.replace(/U\+([0-9a-f]{4,6})(?: (?=U\+))?/gi, (all, hex) => one(hex, all.trim()))
		.replace(/\\u\{([0-9a-fA-F]{1,8})\}|\\U([0-9a-fA-F]{8})|[\\%]u([0-9a-fA-F]{4})|\\x([0-9a-fA-F]{2})|&#[xX]([0-9a-fA-F]{1,8});|&#(\d{1,8});/g, (all, braces, eight, four, two, html, decimal) => (one(decimal ?? braces ?? eight ?? four ?? two ?? html, all, decimal ? 10 : 16)));
}

export const convertUnicode = (input: string, { mode, style, ascii }: { mode: string; style: string; ascii: boolean }) => (mode === "Encode" ? escapeUnicode(input, { style, ascii }) : unescapeUnicode(input, style.startsWith("CSS")));
