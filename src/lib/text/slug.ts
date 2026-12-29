/** Makes address-friendly slugs from titles in any script. */

import { removeAccents } from "./case";

export interface SlugOptions {
	separator?: "-" | "_" | ".";
	lowercase?: boolean;
	/** Writes letters of other scripts with a to z where a simple table exists; otherwise they stay as they are. */
	latinOnly?: boolean;
	/** Leaves out a, the, of and similar words. */
	dropSmallWords?: boolean;
	/** Cuts after a whole word. 0 means no limit. */
	maxLength?: number;
	german?: boolean;
}

const CYRILLIC: Record<string, string> = {
	а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u",
	ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya", є: "ye", і: "i", ї: "yi", ґ: "g", ў: "u", ј: "j", љ: "lj", њ: "nj", ћ: "c", ђ: "dj", џ: "dz",
};
const GREEK: Record<string, string> = {
	α: "a", β: "v", γ: "g", δ: "d", ε: "e", ζ: "z", η: "i", θ: "th", ι: "i", κ: "k", λ: "l", μ: "m", ν: "n", ξ: "x", ο: "o", π: "p", ρ: "r", σ: "s", ς: "s", τ: "t", υ: "y", φ: "f", χ: "ch", ψ: "ps", ω: "o",
};

const DEV_VOWELS: Record<string, string> = { अ: "a", आ: "aa", इ: "i", ई: "ee", उ: "u", ऊ: "oo", ऋ: "ri", ए: "e", ऐ: "ai", ओ: "o", औ: "au", ऑ: "o", ऍ: "e" };
const DEV_SIGNS: Record<string, string> = { "ा": "a", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o", "ॅ": "e" };
const DEV_CONSONANTS: Record<string, string> = {
	क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n", च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "n", ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n", त: "t", थ: "th", द: "d", ध: "dh", न: "n", प: "p", फ: "ph",
	ब: "b", भ: "bh", म: "m", य: "y", र: "r", ल: "l", ळ: "l", व: "v", श: "sh", ष: "sh", स: "s", ह: "h",
};
const DEV_DOTTED: Record<string, string> = { क: "q", ख: "kh", ग: "g", ज: "z", ड: "r", ढ: "rh", फ: "f" };

/** Short words whose usual spelling does not follow from their letters. */
const DEV_WORDS: Record<string, string> = { में: "mein", मैं: "main", यह: "yah", वह: "vah", ये: "ye", वे: "ve" };

/**
 * Hindi the way people type it in Latin letters. Every consonant carries a short "a" unless a sign replaces it, and
 * speech drops that "a" at the end of a word and between vowel + consonant and consonant + vowel: लिखने is likhne.
 */
function devanagariWord(word: string): string {
	const known = DEV_WORDS[word.normalize("NFC")];
	if (known) return known;
	const letters = Array.from(word.normalize("NFD").replace(/[\u200c\u200d]/g, ""));
	const parts: { consonant: string; vowel: string; silent: boolean }[] = [];
	const end = (text: string) => {
		if (parts.length) parts[parts.length - 1].vowel += text;
		else parts.push({ consonant: "", vowel: text, silent: false });
	};
	for (let i = 0; i < letters.length; i++) {
		const letter = letters[i];
		if (letter in DEV_CONSONANTS) {
			let consonant = DEV_CONSONANTS[letter];
			if (letters[i + 1] === "\u093c") {
				consonant = DEV_DOTTED[letter] ?? consonant;
				i++;
			}
			// ज्ञ is said "gy" in Hindi.
			if (letter === "ज" && letters[i + 1] === "\u094d" && letters[i + 2] === "ञ") {
				consonant = "gy";
				i += 2;
			}
			const next = letters[i + 1];
			const previous = parts[parts.length - 1];
			const joined = previous && previous.vowel === "" && previous.consonant;
			if (joined) previous.consonant += consonant;
			else parts.push({ consonant, vowel: "", silent: false });
			const part = parts[parts.length - 1];
			if (next === "\u094d") i++;
			else if (next !== undefined && next in DEV_SIGNS) {
				const last = i + 2 >= letters.length;
				part.vowel = last && next === "\u0940" ? "i" : DEV_SIGNS[next];
				i++;
			} else {
				part.vowel = "a";
				part.silent = true;
			}
		} else if (letter in DEV_VOWELS) parts.push({ consonant: "", vowel: DEV_VOWELS[letter], silent: false });
		else if (letter === "\u0902" || letter === "\u0901") {
			end(letters[i + 1] !== undefined && "पफबभमव".includes(letters[i + 1]) ? "m" : "n");
			parts[parts.length - 1].silent = false;
		} else if (letter === "\u0903") end("h");
		else if (/[\u0966-\u096f]/.test(letter)) parts.push({ consonant: String(letter.charCodeAt(0) - 0x966), vowel: "", silent: false }, { consonant: "", vowel: "", silent: false });
	}
	for (let i = parts.length - 1; i > 0; i--) {
		const [part, next] = [parts[i], parts[i + 1]];
		const single = /^(?:[bcdfghjklmnpqrstvyz]|[bdgjkpt]h|ch|chh|sh|rh)$/.test(part.consonant);
		if (part.silent && single && (!next || (next.vowel && /^(?:[bcdfghjklmnpqrstvyz]|[bdgjkpt]h|ch|chh|sh|rh)$/.test(next.consonant))) && parts[i - 1].vowel) part.vowel = "";
	}
	// A cluster at the end drops its "a" too, except after y, r, l and v: mitra, but shabd.
	const last = parts[parts.length - 1];
	if (parts.length > 1 && last?.silent && !/[yrlv]$/.test(last.consonant)) last.vowel = "";
	return parts.map((part) => part.consonant + part.vowel).join("");
}

export function toLatin(text: string, german = false): string {
	const source = text
		.normalize("NFC")
		.replace(/[\p{Script=Devanagari}\u200c\u200d]+/gu, devanagariWord)
		.replace(/[\p{Script=Cyrillic}\p{Script=Greek}]/gu, (letter) => {
			const base = letter.normalize("NFD")[0];
			const small = letter.toLowerCase();
			const plain = CYRILLIC[small] ?? GREEK[small] ?? CYRILLIC[base.toLowerCase()] ?? GREEK[base.toLowerCase()];
			if (plain === undefined) return letter;
			return letter === small ? plain : plain.charAt(0).toUpperCase() + plain.slice(1);
		});
	const umlauts = german ? source.replace(/[äöü]/g, (letter) => ({ ä: "ae", ö: "oe", ü: "ue" })[letter] ?? letter).replace(/[ÄÖÜ]/g, (letter) => ({ Ä: "Ae", Ö: "Oe", Ü: "Ue" })[letter] ?? letter) : source;
	return removeAccents(umlauts);
}

const SMALL = new Set("a an the and or but of in on at to for by with from as is are was were be it its this that".split(" "));
const SIGNS: [RegExp, string][] = [
	[/&/g, " and "],
	[/%/g, " percent "],
	[/(?<=\p{L}|\s|^)@(?=\p{L}|\s|$)/gu, " at "],
	[/(?<=[A-Z])\+\+/g, "pp"],
	[/(?<=\b[CF])#/g, "-sharp"],
	[/₹\s?(?=\d)/g, "rs "],
];

export function makeSlug(title: string, { separator = "-", lowercase = true, latinOnly = true, dropSmallWords = false, maxLength = 0, german = false }: SlugOptions = {}): string {
	let text = title.normalize("NFC");
	for (const [pattern, word] of SIGNS) text = text.replace(pattern, word);
	// don't becomes dont, 1,000 becomes 1000 and 3.5 stays apart as 3-5.
	text = text.replace(/(?<=[\p{L}\p{M}\d])['’ʼ](?=\p{L})/gu, "").replace(/(?<=\d),(?=\d{3}(?!\d))/g, "");
	if (latinOnly) text = toLatin(text, german);
	if (lowercase) text = text.toLowerCase().normalize("NFC");
	let words: string[] = text.match(latinOnly ? /[A-Za-z0-9]+/g : /[\p{L}\p{M}\p{N}]+/gu) ?? [];
	if (dropSmallWords) {
		const kept = words.filter((word) => !SMALL.has(word.toLowerCase()));
		if (kept.length) words = kept;
	}
	if (maxLength > 0) {
		let length = -1;
		const fitting: string[] = [];
		for (const word of words) {
			length += word.length + 1;
			if (length > maxLength) break;
			fitting.push(word);
		}
		words = fitting.length ? fitting : words.slice(0, 1).map((word) => Array.from(word).slice(0, maxLength).join(""));
	}
	return words.join(separator);
}
