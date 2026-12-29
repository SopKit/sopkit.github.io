/**
 * The ICAO / NATO radiotelephony spelling alphabet: tables, text to code
 * words, code words back to text, the printable chart and quiz helpers.
 *
 * Letters and digit pronunciations: ICAO Annex 10, Volume II (7th edition),
 * Figure 5-1 and 5.2.1.4.3.1. Maritime figure code: ITU Radio Regulations
 * (2020), Appendix 14.
 *
 * Pure functions only; the UI lives in
 * src/components/tools/text/NatoPhoneticAlphabet.tsx.
 */

/** Syllables separated by spaces; a leading * marks a stressed syllable. */
export type Pronunciation = string;

export interface CodeWord {
	char: string;
	word: string;
	say: Pronunciation[];
	/** Respelling that nudges speech engines towards the official sound. */
	speak?: string;
}

export const LETTERS: readonly CodeWord[] = [
	{ char: "A", word: "Alfa", say: ["*AL FAH"] },
	{ char: "B", word: "Bravo", say: ["*BRAH VOH"] },
	{ char: "C", word: "Charlie", say: ["*CHAR LEE", "*SHAR LEE"] },
	{ char: "D", word: "Delta", say: ["*DELL TAH"] },
	{ char: "E", word: "Echo", say: ["*ECK OH"] },
	{ char: "F", word: "Foxtrot", say: ["*FOKS TROT"] },
	{ char: "G", word: "Golf", say: ["GOLF"] },
	{ char: "H", word: "Hotel", say: ["HO *TELL"] },
	{ char: "I", word: "India", say: ["*IN DEE AH"] },
	{ char: "J", word: "Juliett", say: ["*JEW LEE *ETT"], speak: "Juliet" },
	{ char: "K", word: "Kilo", say: ["*KEY LOH"] },
	{ char: "L", word: "Lima", say: ["*LEE MAH"], speak: "Leema" },
	{ char: "M", word: "Mike", say: ["MIKE"] },
	{ char: "N", word: "November", say: ["NO *VEM BER"] },
	{ char: "O", word: "Oscar", say: ["*OSS CAH"] },
	{ char: "P", word: "Papa", say: ["PAH *PAH"] },
	{ char: "Q", word: "Quebec", say: ["KEH *BECK"], speak: "Kebeck" },
	{ char: "R", word: "Romeo", say: ["*ROW ME OH"] },
	{ char: "S", word: "Sierra", say: ["SEE *AIR RAH"] },
	{ char: "T", word: "Tango", say: ["*TANG GO"] },
	{ char: "U", word: "Uniform", say: ["*YOU NEE FORM", "*OO NEE FORM"] },
	{ char: "V", word: "Victor", say: ["*VIK TAH"] },
	{ char: "W", word: "Whiskey", say: ["*WISS KEY"] },
	{ char: "X", word: "X-ray", say: ["*ECKS RAY"] },
	{ char: "Y", word: "Yankee", say: ["*YANG KEY"] },
	{ char: "Z", word: "Zulu", say: ["*ZOO LOO"] },
];

export interface DigitWord extends CodeWord {
	/** ICAO pronunciation written as a word: 4 becomes Fower. */
	radio: string;
	radioSpeak?: string;
	/** ITU maritime code word: 4 becomes Kartefour. */
	itu: string;
	ituSay: Pronunciation;
}

export const DIGITS: readonly DigitWord[] = [
	{ char: "0", word: "Zero", say: ["*ZE *RO"], radio: "Zero", itu: "Nadazero", ituSay: "NAH DAH ZAY ROH" },
	{ char: "1", word: "One", say: ["*WUN"], radio: "Wun", radioSpeak: "one", itu: "Unaone", ituSay: "OO NAH WUN" },
	{ char: "2", word: "Two", say: ["*TOO"], radio: "Too", radioSpeak: "two", itu: "Bissotwo", ituSay: "BEES SOH TOO" },
	{ char: "3", word: "Three", say: ["*TREE"], radio: "Tree", itu: "Terrathree", ituSay: "TAY RAH TREE" },
	{ char: "4", word: "Four", say: ["*FOW er"], radio: "Fower", itu: "Kartefour", ituSay: "KAR TAY FOWER" },
	{ char: "5", word: "Five", say: ["*FIFE"], radio: "Fife", itu: "Pantafive", ituSay: "PAN TAH FIVE" },
	{ char: "6", word: "Six", say: ["*SIX"], radio: "Six", itu: "Soxisix", ituSay: "SOK SEE SIX" },
	{ char: "7", word: "Seven", say: ["*SEV en"], radio: "Seven", itu: "Setteseven", ituSay: "SAY TAY SEVEN" },
	{ char: "8", word: "Eight", say: ["*AIT"], radio: "Ait", radioSpeak: "eight", itu: "Oktoeight", ituSay: "OK TOH AIT" },
	{ char: "9", word: "Nine", say: ["*NIN er"], radio: "Niner", itu: "Novenine", ituSay: "NO VAY NINER" },
];

/**
 * Older and police spelling alphabets, A to Z.
 * Able Baker: NATO's own history page (US forces 1941, RAF 1943).
 * Police: California Highway Patrol aural brevity card CHP 254 (01-2021).
 */
export const ABLE_BAKER =
	"Able Baker Charlie Dog Easy Fox George How Item Jig King Love Mike Nan Oboe Peter Queen Roger Sugar Tare Uncle Victor William X-ray Yoke Zebra".split(" ");
export const CHP_POLICE =
	"Adam Boy Charles David Edward Frank George Henry Ida John King Lincoln Mary Nora Ocean Paul Queen Robert Sam Tom Union Victor William X-ray Yellow Zebra".split(" ");

export function syllables(say: Pronunciation): { text: string; stressed: boolean }[] {
	return say.split(" ").map((part) => (part.startsWith("*") ? { text: part.slice(1), stressed: true } : { text: part, stressed: false }));
}

/** Plain text of a pronunciation: "JEW-LEE-ETT". */
export function plainSay(say: Pronunciation): string {
	return say.replace(/\*/g, "").replace(/ /g, "-");
}

const LETTER_BY_CHAR = new Map(LETTERS.map((entry) => [entry.char, entry]));
const DIGIT_BY_CHAR = new Map(DIGITS.map((entry) => [entry.char, entry]));

/**
 * Names for marks. Only Decimal and Stop are official (ITU Appendix 14); the
 * rest are the ordinary English names, because no code words exist for them.
 */
const SYMBOLS: Readonly<Record<string, string>> = {
	",": "Comma", ":": "Colon", ";": "Semicolon", "?": "Question mark", "!": "Exclamation mark",
	"-": "Dash", "–": "Dash", "—": "Dash", "_": "Underscore", "/": "Slash", "\\": "Backslash",
	"@": "At", "#": "Hash", "&": "Ampersand", "+": "Plus", "=": "Equals", "*": "Asterisk", "%": "Percent",
	"$": "Dollar", "£": "Pound", "€": "Euro", "₹": "Rupee", "'": "Apostrophe", "’": "Apostrophe", "‘": "Apostrophe",
	'"': "Quote", "“": "Quote", "”": "Quote", "(": "Open bracket", ")": "Close bracket",
	"[": "Open square bracket", "]": "Close square bracket", "{": "Open curly bracket", "}": "Close curly bracket",
	"<": "Less than", ">": "Greater than", "~": "Tilde", "^": "Caret", "|": "Pipe", "`": "Backtick",
};

/** Latin letters that NFD does not split into a base letter plus an accent. */
const SPECIAL_LATIN: Readonly<Record<string, string>> = {
	ß: "SS", ẞ: "SS", æ: "AE", Æ: "AE", œ: "OE", Œ: "OE", ø: "O", Ø: "O", ł: "L", Ł: "L", đ: "D", Đ: "D", ð: "D", Ð: "D", þ: "TH", Þ: "TH", ı: "I",
};

export type DigitStyle = "words" | "radio" | "itu" | "keep";
export type SymbolStyle = "name" | "keep" | "skip";
export type OutputStyle = "lines" | "spaced" | "as-in";

export interface SpelledItem {
	kind: "letter" | "digit" | "symbol" | "space" | "newline" | "unknown";
	/** The character shown to the reader: "A", "7", "-". */
	char: string;
	word: string;
	say: Pronunciation | null;
	speak: string;
	capital: boolean;
	/** The original accented or joined letter when it was simplified. */
	from?: string;
}

function baseLetters(char: string): string | null {
	const special = SPECIAL_LATIN[char];
	if (special) return special;
	const base = char.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase();
	return /^[A-Z]+$/.test(base) ? base : null;
}

function dotName(previous: string | undefined, next: string | undefined): string {
	const isDigit = (c: string | undefined) => c !== undefined && c >= "0" && c <= "9";
	if (isDigit(previous) && isDigit(next)) return "Decimal";
	if (previous !== undefined && next !== undefined && /\S/.test(previous) && /\S/.test(next)) return "Dot";
	return "Stop";
}

/** Splits text into code-word items; runs of spaces count as one gap. */
export function spell(text: string, { digits = "words", symbols = "name" }: { digits?: DigitStyle; symbols?: SymbolStyle } = {}): SpelledItem[] {
	const items: SpelledItem[] = [];
	const chars = [...text.normalize("NFC").replace(/\r\n?/g, "\n").trim()];
	const gap = (kind: "space" | "newline") => {
		const last = items[items.length - 1];
		if (!last) return;
		if (last.kind === "space" || last.kind === "newline") {
			if (kind === "newline") items[items.length - 1] = { ...last, kind };
			return;
		}
		items.push({ kind, char: " ", word: "", say: null, speak: "", capital: false });
	};
	chars.forEach((char, i) => {
		if (char === "\n") return gap("newline");
		if (/\s/.test(char)) return gap("space");
		const digit = DIGIT_BY_CHAR.get(char);
		if (digit) {
			const shape =
				digits === "radio"
					? { word: digit.radio, speak: digit.radioSpeak ?? digit.radio, say: digit.say[0] }
					: digits === "itu"
						? { word: digit.itu, speak: plainSay(digit.ituSay).toLowerCase(), say: digit.ituSay }
						: { word: digits === "keep" ? char : digit.word, speak: digit.word, say: digit.say[0] };
			items.push({ kind: "digit", char, capital: false, ...shape });
			return;
		}
		const letters = baseLetters(char);
		if (letters) {
			const capital = char !== char.toLowerCase();
			for (const letter of letters) {
				const entry = LETTER_BY_CHAR.get(letter) as CodeWord;
				items.push({
					kind: "letter",
					char: letter,
					word: entry.word,
					say: entry.say[0],
					speak: entry.speak ?? entry.word,
					capital,
					...(char.toUpperCase() !== letter ? { from: char } : {}),
				});
			}
			return;
		}
		const name = char === "." ? dotName(chars[i - 1], chars[i + 1]) : SYMBOLS[char];
		if (name) {
			if (symbols === "skip") return;
			items.push({ kind: "symbol", char, word: symbols === "keep" ? char : name, say: name === "Decimal" ? "DAY SEE MAL" : null, speak: name, capital: false });
			return;
		}
		// Vowel signs, emoji joiners and whatever a joiner links stay attached.
		const last = items[items.length - 1];
		if (/[\p{M}\p{Cf}]/u.test(char) || last?.char.endsWith("\u200d")) {
			if (last?.kind === "unknown") {
				last.char += char;
				last.word += char;
			}
			return;
		}
		items.push({ kind: "unknown", char, word: char, say: null, speak: "", capital: false });
	});
	// Skipped marks can leave a gap at the end or two gaps in a row.
	while (items.length > 0 && items[items.length - 1].speak === "" && items[items.length - 1].word === "") items.pop();
	return items;
}

/** Turns spelled items into the text that is shown and copied. */
export function renderSpelling(items: readonly SpelledItem[], { style, capitals = false }: { style: OutputStyle; capitals?: boolean }): string {
	const isGap = (item: SpelledItem) => item.kind === "space" || item.kind === "newline";
	const phrase = (item: SpelledItem) => {
		const mark = capitals && item.kind === "letter" && item.capital ? "capital " : "";
		if (style !== "as-in") return mark + item.word;
		if (item.kind === "letter") return `${mark}${capitals && !item.capital ? item.char.toLowerCase() : item.char} as in ${item.word}`;
		if (item.kind === "digit") return `digit ${item.word}`;
		return item.kind === "symbol" ? `symbol ${item.word}` : item.word;
	};
	if (style !== "spaced") return items.map((item) => (isGap(item) ? "" : phrase(item))).join("\n");
	const lines: string[][] = [[]];
	for (const item of items) {
		if (item.kind === "newline") lines.push([]);
		else lines[lines.length - 1].push(item.kind === "space" ? "/" : phrase(item));
	}
	return lines.map((line) => line.join(" ")).join("\n");
}

/* ------------------------------------------------------------------ */
/* Code words back to text                                             */
/* ------------------------------------------------------------------ */

/** Lower-case phrases (single spaces) to the character they stand for. */
const PHRASES = new Map<string, string>();
/** Words long enough to be matched despite a typing slip. */
const FUZZY: { word: string; char: string; label: string }[] = [];

const normaliseWord = (word: string) => word.toLowerCase().replace(/-/g, " ");

for (const entry of LETTERS) {
	PHRASES.set(normaliseWord(entry.word), entry.char);
	FUZZY.push({ word: entry.word.toLowerCase().replace("-", ""), char: entry.char, label: entry.word });
}
for (const entry of DIGITS) {
	for (const word of [entry.word, entry.radio, entry.itu]) {
		PHRASES.set(word.toLowerCase(), entry.char);
		if (word.length >= 4) FUZZY.push({ word: word.toLowerCase(), char: entry.char, label: word });
	}
}
for (const [char, name] of Object.entries(SYMBOLS)) {
	const key = name.toLowerCase();
	if (!PHRASES.has(key)) PHRASES.set(key, char);
}
for (const [phrase, char] of Object.entries({
	alpha: "A", juliet: "J", juliette: "J", whisky: "W", xray: "X", exray: "X", oskar: "O", poppa: "P", fox: "F",
	ate: "8", zeero: "0",
	decimal: ".", stop: ".", "full stop": ".", dot: ".", point: ".", period: ".",
	hyphen: "-", minus: "-", "forward slash": "/", stroke: "/", "back slash": "\\", "at sign": "@", hashtag: "#", "pound sign": "£", "number sign": "#",
	and: "&", star: "*", "percent sign": "%", "dollar sign": "$", "quotation mark": '"', "exclamation point": "!",
	"open parenthesis": "(", "close parenthesis": ")", "vertical bar": "|",
	space: " ",
})) {
	PHRASES.set(phrase, char);
}
const LONGEST_PHRASE = 3;

/** Edit distance that also counts two swapped neighbours as one slip. */
function editDistance(a: string, b: string): number {
	const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array<number>(b.length).fill(0)]);
	for (let j = 1; j <= b.length; j++) rows[0][j] = j;
	for (let i = 1; i <= a.length; i++) {
		for (let j = 1; j <= b.length; j++) {
			const cost = a[i - 1] === b[j - 1] ? 0 : 1;
			rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
			if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
		}
	}
	return rows[a.length][b.length];
}

/** Closest code word within one slip (4-5 letters) or two (6 and up). */
function nearest(token: string): { char: string; label: string } | null {
	const allowed = token.length < 4 ? 0 : token.length < 6 ? 1 : 2;
	if (allowed === 0 || token.length > 14) return null;
	let best = allowed + 1;
	let match: { char: string; label: string } | null = null;
	for (const entry of FUZZY) {
		if (Math.abs(entry.word.length - token.length) > allowed) continue;
		const distance = editDistance(token, entry.word);
		if (distance < best) {
			best = distance;
			match = entry;
		} else if (distance === best && match && match.char !== entry.char) {
			match = null;
		}
	}
	return match;
}

export interface DecodeResult {
	text: string;
	/** Misspelled words that were matched to a code word. */
	corrections: { typed: string; word: string }[];
	/** Words that match nothing; shown in [brackets] in the text. */
	unknown: string[];
}

const CAPITAL_MARKS = new Set(["capital", "cap", "uppercase", "upper"]);
const SMALL_MARKS = new Set(["small", "lowercase", "lower"]);
const LABELS = new Set(["digit", "number", "figure", "symbol", "letter"]);

/**
 * Reads code words back into characters. Case, commas and line breaks are
 * forgiven. `strict` refuses plain letters and digits, for the quiz.
 */
export function decodeSpelling(input: string, { strict = false }: { strict?: boolean } = {}): DecodeResult {
	const corrections = new Map<string, string>();
	const unknown = new Set<string>();
	let sawCaseMark = false;

	const readLine = (line: string): string[] => {
		const tokens = line
			.replace(/(^|\s)\S\s+(?:as\s+in|for)\s+/gi, "$1")
			.replace(/\s\/\s|^\/\s|\s\/$/g, " space ")
			.split(/[\s,;]+/)
			.flatMap((token) => (/^[\p{L}\d]+(?:[-/.·•|+][\p{L}\d]+)+$/u.test(token) ? token.split(/[-/.·•|+]/) : [token]))
			.filter((token) => token !== "" && !/^[-–—•·]+$/.test(token));
		const out: string[] = [];
		let forced: "upper" | "lower" | null = null;
		const push = (char: string) => {
			const isLetter = /^[A-Z]$/i.test(char);
			// "\u0001" marks a letter with no case mark; settled at the end.
			out.push(isLetter ? (forced === "upper" ? char.toUpperCase() : forced === "lower" ? char.toLowerCase() : `\u0001${char.toUpperCase()}`) : char);
			forced = null;
		};
		for (let i = 0; i < tokens.length; i++) {
			const cleaned = tokens.slice(i, i + LONGEST_PHRASE).map((token) => token.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/^[^a-z\d]+|[^a-z\d]+$/g, ""));
			const word = cleaned[0];
			let matched = 0;
			for (let length = cleaned.length; length > 0 && matched === 0; length--) {
				const char = PHRASES.get(cleaned.slice(0, length).join(" "));
				if (char !== undefined) {
					push(char);
					matched = length;
				}
			}
			if (matched > 0) {
				i += matched - 1;
				continue;
			}
			const hasNext = i + 1 < tokens.length;
			if (hasNext && (CAPITAL_MARKS.has(word) || SMALL_MARKS.has(word))) {
				forced = CAPITAL_MARKS.has(word) ? "upper" : "lower";
				sawCaseMark = true;
				continue;
			}
			if (hasNext && LABELS.has(word)) continue;
			const token = tokens[i];
			if (!strict) {
				// Digits, single letters and symbols that were never spelled out.
				if (/^\d+$/.test(word) || /^[a-z]$/.test(word)) {
					for (const char of word) push(char);
					continue;
				}
				if (word === "" && [...token].length === 1) {
					push(token);
					continue;
				}
			}
			const close = nearest(word);
			if (close) {
				corrections.set(token, close.label);
				push(close.char);
			} else {
				unknown.add(token);
				out.push(`[${token}]`);
			}
		}
		return out;
	};

	const lines = input.trim().split(/\r\n?|\n/).map(readLine);
	const filled = lines.filter((line) => line.length > 0);
	// One code word on every line is a list, where a blank line is a space.
	const isList = filled.length > 1 && filled.every((line) => line.length === 1);
	const joined = isList
		? lines.map((line) => (line.length === 0 ? " " : line[0])).join("").replace(/ {2,}/g, " ")
		: lines.map((line) => line.join("")).join("\n");
	const text = joined.replace(/\u0001([A-Z])/g, (_, letter: string) => (sawCaseMark ? letter.toLowerCase() : letter));
	return { text: text.trim(), corrections: [...corrections].map(([typed, word]) => ({ typed, word })), unknown: [...unknown] };
}

/* ------------------------------------------------------------------ */
/* Quiz                                                                */
/* ------------------------------------------------------------------ */

export type QuizKind = "letters" | "codes";
export const QUIZ_LENGTH = 10;

/** Picks questions with the given random source (0 ≤ n < 1). */
export function makeQuiz(kind: QuizKind, random: () => number, length = QUIZ_LENGTH): string[] {
	const pick = (from: string) => from[Math.floor(random() * from.length)];
	const alphabet = LETTERS.map((entry) => entry.char);
	if (kind === "codes") {
		const letters = alphabet.join("");
		return Array.from({ length }, () => pick(letters) + pick(letters) + pick("0123456789") + pick("0123456789"));
	}
	for (let i = alphabet.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[alphabet[i], alphabet[j]] = [alphabet[j], alphabet[i]];
	}
	return alphabet.slice(0, length);
}

export interface QuizCheck {
	correct: boolean;
	/** Right word, wrong spelling. */
	misspelled: boolean;
	answer: string;
}

export function checkQuizAnswer(question: string, typed: string): QuizCheck {
	const result = decodeSpelling(typed, { strict: true });
	return {
		correct: result.text.replace(/\s/g, "") === question,
		misspelled: result.corrections.length > 0,
		answer: renderSpelling(spell(question), { style: "spaced" }),
	};
}

/* ------------------------------------------------------------------ */
/* Printable chart                                                     */
/* ------------------------------------------------------------------ */

const sayHtml = (say: Pronunciation) => syllables(say).map((part) => (part.stressed ? `<u>${part.text}</u>` : part.text)).join(" ");

/** A complete one-page HTML document holding only the chart. */
export function chartDocument(): string {
	const letterRows = (from: number, to: number) =>
		LETTERS.slice(from, to)
			.map((entry) => `<tr><th scope="row">${entry.char}</th><td class="w">${entry.word}</td><td>${entry.say.map(sayHtml).join(" or ")}</td></tr>`)
			.join("");
	const head = "<thead><tr><th>Letter</th><th>Word</th><th>Say</th></tr></thead>";
	const digitRows = DIGITS.map(
		(entry) => `<tr><th scope="row">${entry.char}</th><td class="w">${entry.word}</td><td>${sayHtml(entry.say[0])}</td><td>${entry.itu}</td><td>${entry.ituSay}</td></tr>`,
	).join("");
	return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>NATO phonetic alphabet chart</title><style>
@page{margin:12mm}*{box-sizing:border-box}body{margin:0;font:11pt/1.3 system-ui,Arial,sans-serif;color:#000;background:#fff}
h1{font-size:17pt;margin:0 0 3mm}h2{font-size:12pt;margin:5mm 0 2mm}.two{display:grid;grid-template-columns:1fr 1fr;gap:8mm}
table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #999;padding:1.1mm 2mm;text-align:left}thead th{font-size:9pt;border-bottom:2px solid #000}
tbody th{font-size:13pt;width:12mm}.w{font-weight:700}p{font-size:8.5pt;margin:4mm 0 0}
</style></head><body><h1>NATO / ICAO phonetic alphabet</h1><div class="two"><table>${head}<tbody>${letterRows(0, 13)}</tbody></table><table>${head}<tbody>${letterRows(13, 26)}</tbody></table></div>
<h2>Digits</h2><table><thead><tr><th>Digit</th><th>Word</th><th>Say (ICAO)</th><th>Maritime word (ITU)</th><th>Say (ITU)</th></tr></thead><tbody>${digitRows}</tbody></table>
<p>Underlined syllables are stressed; ITU digit words stress every syllable equally. Sources: ICAO Annex 10 Volume II, Figure 5-1 and 5.2.1.4.3.1; ITU Radio Regulations 2020, Appendix 14.</p></body></html>`;
}
