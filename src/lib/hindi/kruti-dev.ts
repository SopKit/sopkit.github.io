/**
 * Kruti Dev 010 ⇄ Unicode Devanagari.
 *
 * Kruti Dev 010 is not a text encoding. Each character code draws one piece of
 * a Hindi letter, and the pieces are stored left to right as they look on
 * paper. Unicode stores the sounds in the order they are spoken. So both
 * directions need two steps: swap each piece for its letters, then put ि and
 * the reph (the hook of र्) where the other system keeps them.
 *
 * The glyph list was compiled from two published Alt-code charts for Kruti Dev
 * 010 (indiatyping.com "Hindi typing code" and typingbaba.com "Alt Key Code
 * Chart") and checked against Hindi government PDFs that embed the font.
 */

const has = (table: object, key: string) => Object.prototype.hasOwnProperty.call(table, key);

/** ि drawn before its letter. */
const PRE_I = "\uE000";
/** र् drawn above the end of its syllable. */
const REPH = "\uE001";
/** The glyph that serves as both visarga and colon. */
const COLON = "\uE002";
const QUOTE = "\uE003";
const DOUBLE_QUOTE = "\uE004";

const HALANT = "\u094D";
const NUKTA = "\u093C";

/** Kruti Dev piece → what it stands for. Longer keys win. */
const GLYPHS: Readonly<Record<string, string>> = {
	// Vowels and vowel signs
	v: "अ", b: "इ", m: "उ", ",": "ए", _: "ऋ", "\u00C3": "ई", "\u00C5": "ऊ",
	k: "ा", f: PRE_I, h: "ी", q: "ु", w: "ू", "`": "ृ", "\u00A4": "ॄ", "\u00A7": "ॄ", s: "े", S: "ै", W: "ॅ",
	"\u201A": "ॉ", "\u00A2": "े", "\u00A8": "ो", "\u00AE": "ो", "\u00A9": "ौ",
	a: "ं", "\u00A1": "ँ", "~": HALANT, "+": NUKTA, "\u00B7": "ऽ",
	// Full letters
	d: "क", x: "ग", "\u00C4": "घ", "\u00B3": "ङ", p: "च", N: "छ", t: "ज", ">": "झ", "\u00B4": "ञ", "\u00A5": "ञ",
	V: "ट", B: "ठ", M: "ड", "<": "ढ", r: "त", n: "द", u: "न", i: "प", Q: "फ", c: "ब", "\u00D2": "भ", e: "म",
	";": "य", j: "र", y: "ल", G: "ळ", o: "व", l: "स", g: "ह",
	"#": "रु", ":": "रू",
	// Half letters. The stroke k (ा) after one of these completes it.
	D: "क्", "[": "ख्", X: "ग्", "?": "घ्", P: "च्", T: "ज्", "\u00D6": "झ्", "\u00F7": "झ्", ".": "ण्", R: "त्", F: "थ्",
	"/": "ध्", "\u00CB": "ध्", "\u00E8": "ध्", U: "न्", "\u00DA": "न्", I: "प्", "\u00B6": "फ्", C: "ब्", H: "भ्", E: "म्",
	"\u00B8": "य्", Y: "ल्", O: "व्", "'": "श्", "\u00DC": "श्", "\u201C": "श्", "\u201D": "श्",
	'"': "ष्", "\u2018": "ष्", "\u2019": "ष्", L: "स्", "\u00BA": "ह्",
	// Joined letters
	"{": "क्ष्", "=": "त्र", "\u00AB": "त्र्", K: "ज्ञ", J: "श्र",
	"|": "द्य", "}": "द्व", ")": "द्ध", "\u00CC": "द्द", "\u00ED": "द्द", "\u02DC": "द्भ", "\u00F6": "द्भ", "\u00F9": "द्म", "\u00E6": "द्र", "\u2013": "दृ",
	"\u00D8": "क्र", "\u00E4": "क्त", "\u00F4": "क्क", "\u00D1": "कृ", "\u2014": "कृ", "\u00A3": "ख्र",
	"\u00D9": "त्त्", "\u0178": "त्त्", "\u00E9": "न्न", "\u2122": "न्न्", "\u00C1": "प्र", "\u00E7": "प्र", "\u00DD": "फ्र",
	"\u00CD": "ट्ट", "\u00EA": "ट्ट", "\u00CE": "ट्ठ", "\u00EB": "ट्ठ", "\u00F0": "ठ्ठ", "\u00CF": "ड्ड", "\u00EC": "ड्ड", "\u00D4": "ड्ढ", "\u00EF": "ड्ढ",
	"\u00E0": "ह्न", "\u00E1": "ह्य", "\u00E2": "हृ", "\u00E3": "ह्म", "\u00F3": "स्त्र",
	z: "्र", "\u00AA": "्र", "\u00D3": "्य", "\u00EE": "्य",
	// Reph, alone and drawn together with another sign
	Z: REPH, "\u00B1": `${REPH}ं`, "\u00C6": PRE_I + REPH, "\u00C7": `${PRE_I}ं`, "\u00C9": `${PRE_I + REPH}ं`,
	"\u00C8": "ीं", "\u00CA": `ी${REPH}`, "\u00F5": `ै${REPH}ं`, "\u203A": `ै${REPH}ं`,
	// Digits: the plain keys draw 0-9, the Alt codes draw ०-९
	"\u0192": "१", "\u201E": "२", "\u2026": "३", "\u2020": "४", "\u2021": "५", "\u02C6": "६", "\u2030": "७", "\u0160": "८", "\u2039": "९",
	"\u0152": "०", "\u00E5": "०",
	// Punctuation
	A: "।", "]": ",", "-": ".", "&": "-", "%": COLON, "(": ";", "\\": "?", "@": "/", "$": "+", "\u00BE": "=", "\u00BB": "÷",
	"\u00BC": "(", "\u00BD": ")", "\u00BF": "{", "\u00F8": "{", "\u00C0": "}", "\u00F1": "॰", "\u00DB": "•",
	"^": QUOTE, "*": QUOTE, "\u00DE": DOUBLE_QUOTE, "\u00DF": DOUBLE_QUOTE, "^^": DOUBLE_QUOTE, "**": DOUBLE_QUOTE, AA: "॥",
	"\u00A0": " ",
};

const LONGEST_GLYPH = Math.max(...Object.keys(GLYPHS).map((g) => g.length));

/** Windows-1252 bytes 0x80-0x9F that arrive as control characters when a file was read as Latin-1. */
const C1: Readonly<Record<string, string>> = {
	"\u0082": "\u201A", "\u0083": "\u0192", "\u0084": "\u201E", "\u0085": "\u2026", "\u0086": "\u2020", "\u0087": "\u2021", "\u0088": "\u02C6",
	"\u0089": "\u2030", "\u008A": "\u0160", "\u008B": "\u2039", "\u008C": "\u0152", "\u0091": "\u2018", "\u0092": "\u2019", "\u0093": "\u201C",
	"\u0094": "\u201D", "\u0096": "\u2013", "\u0097": "\u2014", "\u0098": "\u02DC", "\u0099": "\u2122", "\u009B": "\u203A", "\u009F": "\u0178",
};

/** Two-part signs and vowels, applied in this order to a syllable's signs. */
const SIGN_JOINS: ReadonlyArray<readonly [string, string]> = [
	["ा", "े", "ो"], ["ा", "ै", "ौ"], ["ा", "ॅ", "ॉ"],
].map(([a, b, out]) => [a + b, out] as const);

const VOWEL_JOINS: Readonly<Record<string, string>> = {
	"अा": "आ", "अो": "ओ", "अौ": "औ", "अॉ": "ऑ", "एे": "ऐ", "एॅ": "ऍ", "उू": "ऊ",
};

const MATRAS = "ािीुूृॄॅेैॉोौ";
const LETTER = "\u0915-\u0939\u0958-\u095F";
const VOWEL = "\u0904-\u0914";
/** One syllable in picture order: [ि + its marks] letters [signs in any order]. */
const SYLLABLE = new RegExp(
	`(?:(${PRE_I})([${REPH}ं]*))?` +
		`((?:[${LETTER}]${NUKTA}?${HALANT})*[${LETTER}]${NUKTA}?${HALANT}?|[${VOWEL}])` +
		`((?:[${MATRAS}ंँ${NUKTA}${REPH}]|${HALANT}र)*)`,
	"g",
);

const isDeva = (ch: string | undefined) => ch !== undefined && /[\u0900-\u0963\u0970-\u097F]/.test(ch);

/** Words that end in a visarga. After any other word the same glyph is read as a colon. */
const VISARGA_WORDS = new Set(
	(
		"अतः पुनः प्रातः प्रायः स्वतः अंततः अन्ततः अंशतः मूलतः पूर्णतः मुख्यतः सामान्यतः साधारणतः संभवतः सम्भवतः विशेषतः विशेषतया क्रमशः वस्तुतः " +
		"फलतः परिणामतः स्वभावतः सर्वतः यथार्थतः तत्त्वतः तत्वतः कार्यतः विधितः प्रथमतः प्रत्यक्षतः आंशिकतः अक्षरशः शतशः कोटिशः शब्दशः शनैः " +
		"छः नमः अधः बहिः अंतः अन्तः निः दुः यशः तपः मनः वयः चतुः प्रादुः तेजः शुभः ओउमः स्वः भुवः भूः नामतः कानूनतः न्यायतः व्यक्तिशः अल्पशः"
	).split(" "),
);

function readSyllable(_: string, preI = "", preMarks = "", letters: string, after: string): string {
	let base = letters;
	let signs = preMarks + after;
	const take = (sign: string) => {
		const had = signs.includes(sign);
		if (had) signs = signs.split(sign).join("");
		return had;
	};
	if (take(`${HALANT}र`)) base += `${HALANT}र`;
	if (take(NUKTA) && !base.includes(NUKTA)) base = base.endsWith(HALANT) ? `${base.slice(0, -1)}${NUKTA}${HALANT}` : base + NUKTA;
	const reph = take(REPH);
	if (preI && new RegExp(`[${VOWEL}]`).test(base)) return preI + base + signs;

	// Marks in reading order: vowel sign, then ॅ/ँ/ं. A sign typed twice counts once.
	let vowel = preI ? "ि" : "";
	let top = "";
	for (const ch of signs) {
		if (MATRAS.includes(ch) && ch !== "ॅ") vowel = vowel.includes(ch) ? vowel : vowel + ch;
		else top = top.includes(ch) ? top : top + ch;
	}
	// ि never shares a letter with ा: "f=k" was typed for त्रि.
	if (preI) vowel = vowel.replace("ा", "");
	// े before ा is the same drawing as ा before े.
	vowel = vowel.replace(/^([ेै])ा/, "ा$1");
	// ॅ under a dot is a chandrabindu: gkWa is हाँ.
	if (top.includes("ॅ") && top.includes("ं")) top = "ँ";
	let tail = vowel + top;
	for (const [pair, joined] of SIGN_JOINS) tail = tail.replace(pair, joined);

	// A half letter that already carries a sign is a letter whose stroke was left out.
	if (tail && base.endsWith(HALANT)) base = base.slice(0, -1);
	if (reph && base === "इ") return `ई${tail}`;
	const lead = tail.slice(0, 1);
	if (VOWEL_JOINS[base + lead]) {
		base = VOWEL_JOINS[base + lead];
		tail = tail.slice(1);
	}
	return (reph ? `र${HALANT}` : "") + base + tail;
}

/**
 * Word's smart quotes turn the ' key (श्) into ‘ ’ and the " key (ष्) into “ ”.
 * In the font those four codes draw the other letter of the pair: ‘ ’ is ष्
 * and “ ” is श्. Both habits occur in real files, one per file, so words whose
 * spelling is certain decide which one this text follows. Q marks the quote.
 */
const quoteWords = (list: string) =>
	new RegExp(list.split(" ").map((w) => w.replace(/[.?|()[\]\\^$*+{}]/g, "\\$&").replace("Q", "[‘’“”]")).join("|"), "g");
/** आवश्यक शुल्क शामिल शर्त शक्ति शब्द शासन देश राशि परामर्श उद्देश्य आशय प्रतिशत संशोधन आशोधन प्रकाशित विश्व -शन -श्च- विशे- शहर शर्मा शिक्षा शुरू शांति */
const SURE_SH = quoteWords("vkoQ;d QkqYd Qkkfey Qkr QkfDr QkCn Qkklu nsQk jkfQk ijkeQkZ mn~nsQ; vkQk; izfrQkr laQkks vkQkks izdkfQkr foQo kQku sQku Qp foQks Qkgj QkekZ fQk{kk Qkq: Qkkafr");
/** -ष्ट -ष्ठ -ष्ण वर्ष विषय भाषा दोष घोषित वार्षिक पुरुष कृषि */
const SURE_SS = quoteWords("QV QB Q.k oQkZ oQkksZ foQk; HkkQkk nksQk ?kksfQkr okfQkZd iq#Qk d`fQk ÑfQk");

function smartQuotesAreKeys(text: string): boolean {
	const count = (sure: RegExp, keyQuote: RegExp) =>
		[...(text.match(sure) ?? [])].reduce((n: number, word) => n + (keyQuote.test(word) ? 1 : -1), 0);
	return count(SURE_SH, /[‘’]/) + count(SURE_SS, /[“”]/) > 0;
}

/** Converts text typed in Kruti Dev 010 to Unicode. Characters the font has no piece for are left as they are. */
export function krutiDevToUnicode(input: string): string {
	let raw = "";
	let text = input.replace(/[\u0082-\u009F]/g, (c) => C1[c] ?? c);
	if (/[‘’“”]/.test(text) && smartQuotesAreKeys(text)) text = text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
	for (let i = 0; i < text.length; ) {
		let hit = "";
		for (let len = Math.min(LONGEST_GLYPH, text.length - i); len > 0; len--) {
			const piece = text.slice(i, i + len);
			if (has(GLYPHS, piece)) {
				hit = piece;
				break;
			}
		}
		raw += hit ? GLYPHS[hit] : text[i];
		i += hit.length || 1;
	}

	return (
		raw
			// क् + ् + र: the slash was typed after a half letter.
			.replace(new RegExp(`${HALANT}{2,}`, "g"), HALANT)
			// Half letter + stroke = full letter: ख् + ा → ख, and ख् + ़ + ा → ख़.
			.replace(new RegExp(`${HALANT}(${NUKTA}?)ा`, "g"), "$1")
			.replace(new RegExp(`${HALANT}${NUKTA}`, "g"), NUKTA + HALANT)
			.replace(/([ाीुूृेैॅंँ])\1+/g, "$1")
			// Text copied from a PDF often has the sign after the comma or bracket: gS]a is हैं,
			.replace(new RegExp(`([${LETTER}${MATRAS}])([),;.।${QUOTE}${DOUBLE_QUOTE}]+)([ेैंँ${REPH}]+)`, "g"), "$1$3$2")
			.replace(SYLLABLE, readSyllable)
			.split(PRE_I).join("ि")
			.split(REPH).join(`र${HALANT}`)
			.replace(new RegExp(COLON, "g"), (_, at: number, all: string) => {
				if (!isDeva(all[at - 1])) return ":";
				if (isDeva(all[at + 1])) return "ः";
				const word = /[\u0900-\u0963]+$/.exec(all.slice(Math.max(0, at - 30), at))?.[0] ?? "";
				return VISARGA_WORDS.has(`${word}ः`) ? "ः" : ":";
			})
			// Typists swap the opening and closing quote glyphs, so the place decides.
			.replace(new RegExp(`[${QUOTE}${DOUBLE_QUOTE}]`, "g"), (mark, at: number, all: string) => {
				const opens = /^$|[\s([{\-/\uE003\uE004]/.test(all[at - 1] ?? "") && /\S/.test(all[at + 1] ?? "");
				if (mark === QUOTE) return opens ? "‘" : "’";
				return opens ? "“" : "”";
			})
			.normalize("NFC")
	);
}

/* ------------------------------------------------------------------ */
/* Unicode → Kruti Dev 010                                             */
/* ------------------------------------------------------------------ */

/** Consonant sequences with their own glyphs. Longest match first; ् at the end marks a half form. */
const CLUSTERS: Readonly<Record<string, string>> = {
	क: "d", ख: "[k", ग: "x", घ: "?k", ङ: "³", च: "p", छ: "N", ज: "t", झ: ">", ञ: "¥", ट: "V", ठ: "B", ड: "M", ढ: "<", ण: ".k",
	त: "r", थ: "Fk", द: "n", ध: "/k", न: "u", प: "i", फ: "Q", ब: "c", भ: "Hk", म: "e", य: ";", र: "j", ल: "y", ळ: "G", व: "o",
	श: "'k", ष: '"k', स: "l", ह: "g",
	"क्": "D", "ख्": "[", "ग्": "X", "घ्": "?", "च्": "P", "ज्": "T", "झ्": "÷", "ण्": ".", "त्": "R", "थ्": "F", "ध्": "/", "न्": "U",
	"प्": "I", "फ्": "¶", "ब्": "C", "भ्": "H", "म्": "E", "य्": "¸", "ल्": "Y", "व्": "O", "श्": "'", "ष्": '"', "स्": "L", "ह्": "º",
	"क्ष": "{k", "क्ष्": "{", "त्र": "=", "त्र्": "«", "ज्ञ": "K", "श्र": "J", "क्र": "Ø", "फ्र": "Ý", "प्र": "iz", "द्र": "nz",
	"द्य": "|", "द्व": "}", "द्ध": ")", "द्द": "í", "द्भ": "ö", "द्म": "ù", "त्त": "Ùk", "त्त्": "Ù", "न्न": "é", "क्क": "ô", "द्द्व": "n~}", "द्द्य": "n~|",
	"ट्ट": "ê", "ट्ठ": "ë", "ठ्ठ": "ð", "ड्ड": "ì", "ड्ढ": "ï", "ह्न": "à", "ह्य": "á", "ह्म": "ã",
	"ट्र": "Vª", "ठ्र": "Bª", "ड्र": "Mª", "ढ्र": "<ª", "छ्र": "Nª", "ह्र": "gª",
	"ट्य": "Vî", "ठ्य": "Bî", "ड्य": "Mî", "ढ्य": "<î", "छ्य": "Nî",
};
const LONGEST_CLUSTER = Math.max(...Object.keys(CLUSTERS).map((c) => c.length));

const VOWELS: Readonly<Record<string, string>> = {
	अ: "v", आ: "vk", इ: "b", ई: "bZ", उ: "m", ऊ: "Å", ऋ: "_", ए: ",", ऐ: ",s", ऍ: ",W", ऑ: "vkW", ओ: "vks", औ: "vkS",
};
const SIGNS: Readonly<Record<string, string>> = {
	"ा": "k", "ी": "h", "ु": "q", "ू": "w", "ृ": "`", "ॄ": "¤", "े": "s", "ै": "S", "ॅ": "W", "ॉ": "kW", "ो": "ks", "ौ": "kS",
	"ं": "a", "ँ": "¡", "ः": "%",
};
const MARKS: Readonly<Record<string, string>> = {
	"।": "A", "॥": "AA", "ऽ": "·", "॰": "ñ", "०": "å", "१": "ƒ", "२": "„", "३": "…", "४": "†", "५": "‡", "६": "ˆ", "७": "‰", "८": "Š", "९": "‹",
	",": "]", ".": "-", "-": "&", "‐": "&", "‑": "&", "–": "&", "—": "&", ":": "%", ";": "(", "?": "\\", "/": "@", "+": "$", "=": "¾", "÷": "»",
	"(": "¼", ")": "½", "{": "¿", "}": "À", "‘": "^", "’": "*", "“": "Þ", "”": "ß", "•": "Û", "…": "---", "!": "!", "°": "°",
	" ": " ", "\n": "\n", "\t": "\t", "\u00A0": " ", "\u200C": "", "\u200D": "", "\uFEFF": "",
};

const HINDI_SYLLABLE = new RegExp(
	`((?:[\u0915-\u0939]${NUKTA}?${HALANT}[\u200C\u200D]?)*[\u0915-\u0939]${NUKTA}?(?:${HALANT}[\u200C\u200D]?)?|[\u0905-\u0914])([\u093E-\u094C]*)([\u0901-\u0903]*)`,
	"y",
);

/** Letters of one syllable, without its vowel sign, as Kruti Dev pieces. Null when a letter has no glyph. */
function clusterPieces(cluster: string): string | null {
	let out = "";
	for (let i = 0; i < cluster.length; ) {
		// Half letter with a dot: ज़् is T then +.
		if (cluster[i + 1] === NUKTA && cluster[i + 2] === HALANT && cluster.length > i + 3 && CLUSTERS[cluster[i] + HALANT] && !/^र(?!\u094D)/.test(cluster.slice(i + 3))) {
			out += `${CLUSTERS[cluster[i] + HALANT]}+`;
			i += 3;
			continue;
		}
		// Otherwise the dot follows the finished letter: ख़ is [k then +.
		if (cluster[i] === NUKTA) {
			out += "+";
			i++;
			continue;
		}
		if (cluster[i] === HALANT) {
			// ्र hangs under any letter that has a stroke; everything else shows the halant.
			if (cluster[i + 1] === "र" && cluster[i + 2] !== HALANT) {
				out += "z";
				i += 2;
			} else {
				out += "~";
				i++;
			}
			continue;
		}
		let hit = "";
		for (let len = Math.min(LONGEST_CLUSTER, cluster.length - i); len > 0; len--) {
			const part = cluster.slice(i, i + len);
			if (!CLUSTERS[part]) continue;
			const rest = cluster.slice(i + len);
			// Do not split a dotted letter from its dot, or a half form from the ्र that hangs under the full letter.
			if (rest[0] === NUKTA && part.length > 1) continue;
			if (part.endsWith(HALANT) && rest[0] === "र" && rest[1] !== HALANT) continue;
			// A half form only joins if something follows it; at the end of a word the halant is written.
			if (part.endsWith(HALANT) && rest === "") continue;
			hit = part;
			break;
		}
		if (!hit) return null;
		out += CLUSTERS[hit];
		i += hit.length;
	}
	return out;
}

export interface ToKrutiDevResult {
	text: string;
	/** Characters with no Kruti Dev 010 glyph, in order of appearance. They are copied unchanged. */
	unsupported: string[];
}

/** Converts Unicode Hindi to the codes that draw the same text in the Kruti Dev 010 font. */
export function unicodeToKrutiDev(input: string): ToKrutiDevResult {
	// Decompose ड़, ज़ and the rest into letter + dot, the way the font builds them.
	const text = input.replace(/\r\n?/g, "\n").normalize("NFC").normalize("NFD");
	const unsupported = new Set<string>();
	let out = "";
	let doubleOpen = false;
	let singleOpen = false;
	for (let i = 0; i < text.length; ) {
		HINDI_SYLLABLE.lastIndex = i;
		const m = HINDI_SYLLABLE.exec(text);
		if (m) {
			const [whole, lettersRaw, vowelSigns, marks] = m;
			let letters = lettersRaw.replace(/[\u200C\u200D]/g, "");
			let piece: string | null;
			let reph = false;
			if (VOWELS[letters]) piece = VOWELS[letters];
			else if (letters === "रु") piece = null;
			else {
				reph = letters.length > 2 && letters.startsWith(`र${HALANT}`);
				if (reph) letters = letters.slice(2);
				piece = clusterPieces(letters);
			}
			if (piece !== null && [...vowelSigns].every((s) => s === "ि" || SIGNS[s])) {
				let signs = vowelSigns;
				// रु, रू, कृ and हृ have glyphs of their own.
				const own = !reph && { रु: "#", रू: ":", कृ: "Ñ", हृ: "â" }[letters + signs];
				if (own) {
					piece = own;
					signs = "";
				}
				const before = signs.includes("ि") ? "f" : "";
				const signPieces = [...signs].filter((s) => s !== "ि").map((s) => SIGNS[s]).join("");
				let tail = (reph ? "Z" : "") + [...marks].map((s) => SIGNS[s] ?? "").join("");
				if (letters === "ई" && marks.startsWith("ं")) {
					piece = "b";
					tail = `±${tail.slice(1)}`;
				} else tail = tail.replace("Za", "±");
				out += before + piece + signPieces + tail;
				i += whole.length;
				continue;
			}
		}
		const ch = String.fromCodePoint(text.codePointAt(i) as number);
		i += ch.length;
		if (ch === '"') {
			out += doubleOpen ? "ß" : "Þ";
			doubleOpen = !doubleOpen;
		} else if (ch === "'") {
			const closes: boolean = singleOpen || /[^\s(\[{"“‘]/.test(text[i - 2] ?? " ");
			out += closes ? "*" : "^";
			singleOpen = !closes;
		} else if (/[0-9]/.test(ch)) out += ch;
		else if (has(MARKS, ch)) out += MARKS[ch];
		else if (SIGNS[ch]) out += SIGNS[ch];
		else if (ch === HALANT) out += "~";
		else if (ch === NUKTA) out += "+";
		else {
			unsupported.add(ch);
			out += ch;
		}
	}
	return { text: out, unsupported: [...unsupported] };
}

/** True when the text already holds Unicode Hindi letters. */
export function hasUnicodeHindi(text: string): boolean {
	return /[\u0904-\u0939\u0958-\u0961]/.test(text);
}

const ENGLISH_WORDS = new Set(
	"the and of for with shall any such which have has are that this from under been may not other will was were you your act section state name date".split(" "),
);

/** English words in Kruti Dev input. The codes are plain letters, so these come out as wrong Hindi. */
export function englishWordsIn(text: string): string[] {
	const words = text.split(/[\s.,;:()"“”]+/).filter((word) => ENGLISH_WORDS.has(word.toLowerCase()));
	return [...new Set(words)];
}

/** What each key of an ordinary keyboard draws in Kruti Dev 010, for a chart. ि and र् are shown as signs. */
export function krutiDevKey(char: string): string {
	return (GLYPHS[char] ?? char)
		.split(PRE_I).join("ि")
		.split(REPH).join("र्")
		.split(COLON).join(":")
		.split(QUOTE).join(char === "^" ? "‘" : "’");
}
