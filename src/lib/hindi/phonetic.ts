/**
 * Hindi typed in English letters → Devanagari, offline.
 *
 * Roman spelling drops information: "kam" can be कम or काम, "t" can be त or ट.
 * So every word gets a short ranked list instead of one answer:
 *   1. words from the built-in list whose sounds fit the spelling,
 *   2. the spelling read letter by letter, for names and rare words,
 *   3. the same reading with one doubtful letter changed.
 */
import { buildWordList, type LexiconEntry } from "./words";

const HALANT = "\u094D";
const NUKTA = "\u093C";

/* ---------- sounds shared by both scripts ---------- */

/**
 * One sound per character. Capitals: K kh, G gh, C chh, J jh, T th, D dh, B bh,
 * S sh, q the flap ड़, R the flap ढ़. Vowels: a, A aa, i, I ee, u, U oo, e, E ai, o, O au. N nasal dot.
 */
type Sounds = string[];

const DEVA_CONSONANT: Readonly<Record<string, string>> = {
	क: "k", ख: "K", ग: "g", घ: "G", ङ: "n", च: "c", छ: "C", ज: "j", झ: "J", ञ: "n", ट: "t", ठ: "T", ड: "d", ढ: "D", ण: "n",
	त: "t", थ: "T", द: "d", ध: "D", न: "n", प: "p", फ: "f", ब: "b", भ: "B", म: "m", य: "y", र: "r", ल: "l", ळ: "l", व: "v",
	श: "S", ष: "S", स: "s", ह: "h",
};
const DEVA_VOWEL: Readonly<Record<string, string>> = {
	अ: "a", आ: "A", इ: "i", ई: "I", उ: "u", ऊ: "U", ऋ: "ri", ए: "e", ऐ: "E", ओ: "o", औ: "O", ऑ: "o", ऍ: "e",
	"ा": "A", "ि": "i", "ी": "I", "ु": "u", "ू": "U", "ृ": "ri", "े": "e", "ै": "E", "ो": "o", "ौ": "O", "ॉ": "o", "ॅ": "e",
};

function soundsOfHindi(word: string): Sounds {
	const s = word.normalize("NFC");
	const out: Sounds = [];
	for (let i = 0; i < s.length; i++) {
		const ch = s[i];
		if (s.startsWith("ज्ञ", i)) {
			out.push("g", "y");
			i += 2;
		} else if (DEVA_CONSONANT[ch]) {
			const dotted = s[i + 1] === NUKTA;
			if (dotted) i++;
			out.push(dotted && ch === "ड" ? "q" : dotted && ch === "ढ" ? "R" : DEVA_CONSONANT[ch]);
		} else {
			if (DEVA_VOWEL[ch]) out.push(...DEVA_VOWEL[ch]);
			else if (ch === "ं" || ch === "ँ") out.push("N");
			else if (ch === "ः") out.push("h");
			continue;
		}
		// The vowel every bare consonant carries.
		const next = s[i + 1];
		if (next !== HALANT && !(next && DEVA_VOWEL[next] && /[\u093E-\u094C]/.test(next))) out.push("a");
	}
	return out;
}

/** Roman spellings, longest first. */
const ROMAN: ReadonlyArray<readonly [string, string]> = (
	[
		["chchh", "cC"], ["cchh", "cC"], ["shri", "Sri"], ["chh", "C"], ["cch", "cC"], ["ksh", "kS"], ["shh", "S"], ["jny", "gy"], ["gny", "gy"],
		["ch", "c"], ["sh", "S"], ["kh", "K"], ["gh", "G"], ["jh", "J"], ["th", "T"], ["dh", "D"], ["ph", "f"], ["bh", "B"], ["rh", "R"], ["jn", "gy"],
		["aa", "A"], ["ai", "E"], ["ae", "Ae"], ["au", "O"], ["aw", "O"], ["ou", "O"], ["ee", "I"], ["ii", "I"], ["ei", "E"], ["ey", "e"], ["oo", "U"], ["uu", "U"],
		["x", "kS"], ["c", "k"], ["q", "k"], ["z", "j"], ["w", "v"],
	] as const
).slice().sort((a, b) => b[0].length - a[0].length);

function soundsOfRoman(word: string): Sounds {
	const s = word.toLowerCase();
	const out: Sounds = [];
	for (let i = 0; i < s.length; ) {
		// The w of "jawab" is a consonant, so "aw" is औ only when no vowel follows.
		const hit = ROMAN.find(([spelling]) => s.startsWith(spelling, i) && !(spelling === "aw" && /[aeiou]/.test(s[i + 2] ?? "")));
		if (hit) {
			out.push(...hit[1]);
			i += hit[0].length;
		} else {
			if (/[a-z]/.test(s[i])) out.push(s[i]);
			i++;
		}
	}
	return out;
}

/* ---------- looking words up ---------- */

/** What two spellings of one word have in common: consonants and the clear vowels. */
function looseKey(sounds: Sounds): string {
	return sounds
		.join("")
		.replace(/N/g, "n")
		// sheher, shehar and shahar are all शहर
		.replace(/[eE]h[eE](?=[^aAiIuUoO])/g, "h").replace(/[eE](?=h)/g, "")
		.replace(/C/g, "c")
		.replace(/I/g, "i").replace(/U/g, "u").replace(/E/g, "e").replace(/O/g, "o")
		// liye and lie, gaye and gae
		.replace(/iy(?=[aAeo])/g, "i").replace(/([aA])y(?=[ei])/g, "$1")
		.replace(/[aA]/g, "")
		.replace(/m(?=[pbBvsS])/g, "n")
		.replace(/(.)\1+/g, "$1");
}

function keysOfHindi(sounds: Sounds): Set<string> {
	const text = sounds.join("");
	const variants = new Set([text]);
	const more = (from: RegExp, to: string) => {
		for (const v of [...variants]) variants.add(v.replace(from, to));
	};
	more(/N$/, ""); // nahi for नहीं
	more(/N(?=[a-zA-Z])/, ""); // hasna for हँसना
	more(/h$/, ""); // atah, ata for अतः
	more(/q/g, "d"); // ladka for लड़का
	more(/q/g, "r"); // larka for लड़का
	more(/R/g, "D"); // padhna for पढ़ना
	more(/[aA][iI]/, "E"); // bhai for भाई
	more(/[aA]ya?(?=[^aAiIuUeEoO]|$)/, "E"); // jaipur for जयपुर, chai for चाय
	more(/[aA][uU]/, "O"); // jaun for जाऊँ
	return new Set([...variants].map((v) => looseKey([...v])));
}

interface Indexed extends LexiconEntry {
	sounds: Sounds;
}
let index: Map<string, Indexed[]> | null = null;

function lexicon(): Map<string, Indexed[]> {
	if (index) return index;
	index = new Map();
	for (const entry of buildWordList()) {
		const sounds = soundsOfHindi(entry.word);
		const item = { ...entry, sounds };
		for (const key of keysOfHindi(sounds)) {
			const bucket = index.get(key);
			if (bucket) bucket.push(item);
			else index.set(key, [item]);
		}
	}
	return index;
}

const VOWEL_SOUND = /[aAiIuUeEoO]/;
/** Pairs people write the same way, and how far apart they are. */
const NEAR: Readonly<Record<string, number>> = {
	dq: 0, rq: 0, ua: 0.4, aA: 0.25, iI: 0.2, uU: 0.2, eE: 0.45, Aa: 0.9, Ii: 0.8, Uu: 0.8, Ee: 0.6, oO: 0.4, Oo: 0.4, cC: 0.35, Cc: 0.6,
	nN: 0, mN: 0.1, DR: 0, ie: 0.6, ei: 0.6, uo: 0.6, ou: 0.6, Sk: 0.6, aE: 0.8, ae: 0.7, ea: 0.6,
};

/** Cost of reading the typed sounds as this word: 0 is a perfect spelling. */
function distance(typed: Sounds, word: Sounds): number {
	const skipTyped = (j: number) => {
		const t = typed[j];
		if (t === "a") return j === typed.length - 1 ? 0.45 : j === 0 ? 1 : 0.6;
		if (t === typed[j - 1]) return 0.4;
		if (t === "y") return 0.3;
		if (t === "h" || t === "i") return 0.5;
		return 1;
	};
	const skipWord = (i: number) => {
		const w = word[i];
		if (w === "a") return i === word.length - 1 ? 0 : i === 0 ? 1 : 0.12;
		if (w === "c" && word[i + 1] === "C") return 0.1;
		if (w === "N") return i === word.length - 1 ? 0.2 : 0.5;
		if (w === word[i - 1]) return 0.4;
		if (w === "h" && i === word.length - 1) return 0.3;
		if (w === "y") return 0.3;
		return 1;
	};
	let row = [0];
	for (let i = 0; i < word.length; i++) row.push(row[i] + skipWord(i));
	for (let j = 0; j < typed.length; j++) {
		const next = [row[0] + skipTyped(j)];
		for (let i = 0; i < word.length; i++) {
			const t = typed[j];
			const w = word[i];
			let same = t === w ? 0 : (NEAR[t + w] ?? (VOWEL_SOUND.test(t) === VOWEL_SOUND.test(w) ? 1.5 : 3));
			// A word rarely ends in short i or u, so final "i" is ई.
			if (j === typed.length - 1 && i === word.length - 1 && (t + w === "iI" || t + w === "uU" || t + w === "aA")) same = 0;
			// A typed final "a" is आ (mata), unless the word ends in a joined letter (krishna, satya).
			if (j === typed.length - 1 && i === word.length - 1 && t + w === "aa" && VOWEL_SOUND.test(word[i - 2] ?? "a")) same = 0.45;
			let best = Math.min(row[i] + same, row[i + 1] + skipTyped(j), next[i] + skipWord(i));
			if (t === "e" && w === "a" && (typed[j + 1] === "h" || typed[j - 1] === "h")) best = Math.min(best, row[i] + 0.15);
			// "ai" typed for आई or आय, "au" for आऊ
			if (i > 0 && ((t === "E" && /^[aA][iIy]$/.test(word[i - 1] + w)) || (t === "O" && /^[aA][uU]$/.test(word[i - 1] + w)))) best = Math.min(best, row[i - 1] + 0.2);
			next.push(best);
		}
		row = next;
	}
	return row[word.length];
}

const has = (table: object, key: string) => Object.prototype.hasOwnProperty.call(table, key);

/** Everyday spellings that do not follow the sounds. */
const HABITS: Readonly<Record<string, string>> = {
	wo: "वो वह", vo: "वो वह", woh: "वह वो", voh: "वह वो", vah: "वह", wah: "वह वाह", ye: "ये यह", yeh: "यह ये", yah: "यह", yaha: "यहाँ", yahan: "यहाँ",
	me: "में मैं", mein: "में मैं", main: "मैं में", mai: "मैं", mei: "में", he: "है हे", hain: "हैं", hein: "हैं", hai: "है हैं", ha: "हाँ हा", haan: "हाँ", han: "हाँ",
	hu: "हूँ", hun: "हूँ", hoon: "हूँ", hoo: "हूँ", ho: "हो", kyu: "क्यों", kyun: "क्यों", kyo: "क्यों", kyon: "क्यों", kyoon: "क्यों",
	rha: "रहा", rhi: "रही", rhe: "रहे", mubarak: "मुबारक", shubhkamnayein: "शुभकामनाएँ", shubhkamnayen: "शुभकामनाएँ", dukandar: "दुकानदार",
	kyunki: "क्योंकि", kyuki: "क्योंकि", kyoonki: "क्योंकि", kyuke: "क्योंकि", chaiye: "चाहिए", chahie: "चाहिए", chahiye: "चाहिए",
	toh: "तो", to: "तो", aur: "और", or: "और", bahot: "बहुत", bohot: "बहुत", bohat: "बहुत", bhot: "बहुत", bahut: "बहुत", nhi: "नहीं", nai: "नहीं नई",
	gya: "गया", gyi: "गई", gaya: "गया गाया", kar: "कर कार", kal: "कल काल", ki: "की कि", ke: "के", ka: "का", kam: "कम काम", kaam: "काम",
	pe: "पे पर", par: "पर पार", the: "थे", tha: "था", thi: "थी", na: "ना न", ne: "ने", se: "से", ko: "को", sab: "सब", sir: "सिर सर",
	gaon: "गाँव", gaanv: "गाँव", gav: "गाँव", ganv: "गाँव", paanv: "पाँव", pahle: "पहले", pehle: "पहले", pahla: "पहला", pehla: "पहला",
	shri: "श्री", shree: "श्री", sri: "श्री", om: "ॐ ओम", ji: "जी", ek: "एक", chhe: "छह", cheh: "छह", das: "दस", char: "चार", paanch: "पाँच", panch: "पाँच पंच",
	delhi: "दिल्ली", dilli: "दिल्ली", bombay: "मुंबई", mumbai: "मुंबई", lucknow: "लखनऊ", india: "इंडिया", hindustan: "हिंदुस्तान", singh: "सिंह",
	laxmi: "लक्ष्मी", krishna: "कृष्ण कृष्णा", ram: "राम", rama: "राम रामा", shiva: "शिव", yoga: "योग", veda: "वेद", ayurveda: "आयुर्वेद",
	bank: "बैंक", bike: "बाइक", car: "कार", account: "अकाउंट", passport: "पासपोर्ट", admission: "एडमिशन", teacher: "टीचर", student: "स्टूडेंट", minister: "मिनिस्टर",
	player: "प्लेयर", thanks: "थैंक्स", hello: "हैलो", good: "गुड", morning: "मॉर्निंग", night: "नाइट",
	address: "एड्रेस", fees: "फ़ीस", salary: "सैलरी", project: "प्रोजेक्ट", group: "ग्रुप", call: "कॉल", news: "न्यूज़",
	laptop: "लैपटॉप", software: "सॉफ़्टवेयर", download: "डाउनलोड", upload: "अपलोड", app: "ऐप", link: "लिंक", page: "पेज", payment: "पेमेंट",
	order: "ऑर्डर", delivery: "डिलीवरी", nurse: "नर्स", university: "यूनिवर्सिटी", library: "लाइब्रेरी",
	license: "लाइसेंस", licence: "लाइसेंस", madam: "मैडम", uncle: "अंकल", aunty: "आंटी", pan: "पान पैन",
	card: "कार्ड", school: "स्कूल", college: "कॉलेज", doctor: "डॉक्टर", mobile: "मोबाइल", computer: "कंप्यूटर कम्प्यूटर", phone: "फ़ोन", train: "ट्रेन", bus: "बस", office: "ऑफ़िस", internet: "इंटरनेट",
	website: "वेबसाइट", email: "ईमेल", police: "पुलिस", station: "स्टेशन", hospital: "अस्पताल हॉस्पिटल", class: "क्लास", test: "टेस्ट", exam: "एग्ज़ाम", form: "फ़ॉर्म", film: "फ़िल्म",
	kaha: "कहाँ कहा", kahaan: "कहाँ", jaha: "जहाँ", waha: "वहाँ", crore: "करोड़", google: "गूगल", facebook: "फ़ेसबुक", whatsapp: "व्हाट्सऐप", youtube: "यूट्यूब",
	aasan: "आसान आसन", number: "नंबर", cycle: "साइकिल", late: "लेट", bill: "बिल", time: "टाइम", hotel: "होटल", road: "रोड", line: "लाइन", table: "टेबल", driver: "ड्राइवर",
	engineer: "इंजीनियर", manager: "मैनेजर", company: "कंपनी", meeting: "मीटिंग", please: "प्लीज़", sorry: "सॉरी", market: "मार्केट", game: "गेम", video: "वीडियो", photo: "फ़ोटो",
	message: "मैसेज", online: "ऑनलाइन", password: "पासवर्ड", button: "बटन", file: "फ़ाइल", report: "रिपोर्ट", camera: "कैमरा", team: "टीम", match: "मैच", party: "पार्टी",
	happy: "हैप्पी", birthday: "बर्थडे", result: "रिज़ल्ट", certificate: "सर्टिफ़िकेट", ticket: "टिकट", bachhe: "बच्चे", bache: "बच्चे", bacha: "बच्चा", bachha: "बच्चा",
};

/* ---------- reading letter by letter ---------- */

const LETTERS: Readonly<Record<string, string>> = {
	k: "क", K: "ख", g: "ग", G: "घ", c: "च", C: "छ", j: "ज", J: "झ", t: "त", T: "थ", d: "द", D: "ध", n: "न", p: "प", f: "फ", b: "ब", B: "भ",
	m: "म", y: "य", r: "र", R: "ढ़", l: "ल", v: "व", S: "श", s: "स", h: "ह",
};
const FULL_VOWEL: Readonly<Record<string, string>> = { a: "अ", A: "आ", i: "इ", I: "ई", u: "उ", U: "ऊ", e: "ए", E: "ऐ", o: "ओ", O: "औ" };
const VOWEL_SIGN: Readonly<Record<string, string>> = { a: "", A: "ा", i: "ि", I: "ी", u: "ु", U: "ू", e: "े", E: "ै", o: "ो", O: "ौ" };

/** Whether two consonants typed together are normally one joined letter. */
function joins(a: string, b: string, first: boolean, last: boolean): boolean {
	const pair = a + b;
	if (first || last || a === b) return true;
	if (b === "y") return a !== "h";
	if (b === "r") return "kgtdpbsSBfDv".includes(a);
	if (b === "v") return "stdjSkD".includes(a);
	if (a === "s") return "tTkpf".includes(b);
	if (a === "S") return "ktTcCpnmvl".includes(b);
	if (a === "r") return !"nhl".includes(b);
	return /^(cC|kt|kS|kT|pt|bd|tm|gn|hm|lp|jv|mn|tn|bj|gd)$/.test(pair) || (a === "k" && b === "l");
}

interface Letter {
	/** Sound this piece came from. */
	sound: string;
	text: string;
	/** Other letters the same typing may stand for. */
	other: string[];
}

const OTHER: Readonly<Record<string, string[]>> = {
	t: ["ट"], T: ["ठ"], d: ["ड", "ड़"], D: ["ढ", "ढ़"], n: ["ण"], S: ["ष"], s: ["श"], c: ["छ"], f: ["फ़"], r: ["ड़"], j: ["ज़"],
};

function readLetters(sounds: Sounds): Letter[] {
	const out: Letter[] = [];
	const isVowel = (s: string | undefined) => s !== undefined && VOWEL_SOUND.test(s);
	const syllables = sounds.filter(isVowel).length;
	for (let i = 0; i < sounds.length; i++) {
		const s = sounds[i];
		const prev = sounds[i - 1];
		const next = sounds[i + 1];
		const last = i === sounds.length - 1;
		if (isVowel(s)) {
			let v = s;
			// kavita ends in आ, but devendra and dharma end in a joined letter with a silent a.
			const joined = i > 1 && !isVowel(prev) && !isVowel(sounds[i - 2]) && prev !== "y";
			if (last && syllables > 1 && v === "a") {
				if (!joined) v = "A";
			}
			if (last && v === "i") v = "I";
			const after = i > 0 && !isVowel(prev);
			const table = after ? VOWEL_SIGN : FULL_VOWEL;
			const other: string[] = [];
			if (v === "a") other.push(table.A);
			if (v === "A" && s === "a") other.push(table.a);
			if (v === "i") other.push(table.I);
			if (v === "I") other.push(table.i);
			if (v === "u") other.push(table.U);
			if (v === "e") other.push(table.E);
			if (v === "o") other.push(table.O);
			out.push({ sound: v, text: table[v], other });
			continue;
		}
		// n or m before a consonant it is spoken with becomes the dot: hindi → हिंदी.
		if (i > 0 && isVowel(prev) && next && ((s === "n" && /[kKgGcCjJtTdDsS]/.test(next)) || (s === "m" && /[pbB]/.test(next)))) {
			out.push({ sound: s, text: "ं", other: [`${LETTERS[s]}${HALANT}`, "ँ"] });
			continue;
		}
		if (!LETTERS[s]) continue;
		if (s === "g" && next === "y") {
			out.push({ sound: "gy", text: "ज्ञ", other: [`ग${HALANT}य`] });
			i++;
			continue;
		}
		if (s === "k" && next === "S") {
			out.push({ sound: "kS", text: "क्ष", other: [`क${HALANT}स`] });
			i++;
			if (sounds[i + 1] && !isVowel(sounds[i + 1])) out.push({ sound: "", text: HALANT, other: [] });
			continue;
		}
		if (s === "S" && (next === "t" || next === "T")) out.push({ sound: s, text: "ष", other: ["श"] });
		else if ((s === "t" || s === "T") && prev === "S") out.push({ sound: s, text: s === "t" ? "ट" : "ठ", other: [LETTERS[s]] });
		else {
			// ड़, ढ़ and ण do not start a Hindi word or follow another consonant.
			const other = (OTHER[s] ?? []).filter((o) => isVowel(prev) || !["ड़", "ढ़", "ण"].includes(o));
			out.push({ sound: s, text: LETTERS[s], other });
		}
		if (next && !isVowel(next)) {
			const first = !sounds.slice(0, i).some(isVowel);
			const final = i + 1 === sounds.length - 1;
			if (joins(s, next, first, final)) out.push({ sound: "", text: HALANT, other: [""] });
			else out.push({ sound: "", text: "", other: [HALANT] });
		}
	}
	return out;
}

/* ---------- the public part ---------- */

const MAX_CHOICES = 8;

/** Ranked Hindi spellings for one word typed in English letters. Never empty for a word that has letters. */
export function suggestHindi(typedWord: string): string[] {
	const word = typedWord.toLowerCase().replace(/[^a-z]/g, "");
	if (word === "") return [];
	const typed = soundsOfRoman(word);
	const out: string[] = [];
	const add = (w: string) => {
		const s = w.normalize("NFC");
		if (s && !out.includes(s)) out.push(s);
	};

	if (has(HABITS, word)) for (const w of HABITS[word].split(" ")) add(w);

	// "hum" and "tum" both use u, but only one of them is उ.
	const keys = new Set([looseKey(typed)]);
	typed.forEach((s, at) => {
		if (s === "u") keys.add(looseKey(typed.filter((_, k) => k !== at)));
	});
	const found = new Set([...keys].flatMap((key) => lexicon().get(key) ?? []));
	const ranked = [...found]
		.map((entry) => ({ word: entry.word, cost: distance(typed, entry.sounds) + entry.tier * 0.12 }))
		.filter((c) => c.cost <= 1.7)
		.sort((a, b) => a.cost - b.cost);
	const letters = readLetters(typed);
	const spelled = letters.map((l) => l.text).join("");
	// A long word may differ in more places and still be the same word.
	for (const c of ranked) if (c.cost <= 0.9 + typed.length * 0.05) add(c.word);
	add(spelled);
	for (const c of ranked) add(c.word);

	// One doubtful letter at a time: longer vowels first, then the look-alike consonants.
	const vowelsFirst = letters
		.flatMap((l, at) => l.other.map((other) => ({ at, other, order: VOWEL_SOUND.test(l.sound) ? 0 : l.text === HALANT || l.text === "" ? 2 : 1 })))
		.sort((a, b) => a.order - b.order);
	for (const { at, other } of vowelsFirst) {
		if (out.length >= MAX_CHOICES) break;
		add(letters.map((l, k) => (k === at ? other : l.text)).join(""));
	}
	return out.slice(0, MAX_CHOICES);
}

export interface Token {
	typed: string;
	/** Position among the English-letter words, or -1 for everything that is copied unchanged. */
	word: number;
}

/** Web and mail addresses, which stay as they are. */
const ADDRESS = /(?:https?:\/\/|www\.)\S+|\S+@\S+|[\w-]+(?:\.[\w-]+)*\.(?:com|in|org|net|gov|edu|io)\b\S*/gi;

/** Splits text into English-letter words to convert and the pieces between them. */
export function tokenize(text: string): Token[] {
	const out: Token[] = [];
	let word = 0;
	// In mixed-case text a word in capitals is an abbreviation such as PDF.
	const mixed = /[a-z]/.test(text);
	const read = (part: string) => {
		for (const [typed] of part.matchAll(/[A-Za-z]+|[^A-Za-z]+/g)) {
			const convert = /^[A-Za-z]/.test(typed) && !(mixed && /^[A-Z]{2,}$/.test(typed));
			out.push({ typed, word: convert ? word++ : -1 });
		}
	};
	let from = 0;
	for (const m of text.matchAll(ADDRESS)) {
		read(text.slice(from, m.index));
		out.push({ typed: m[0], word: -1 });
		from = m.index + m[0].length;
	}
	read(text.slice(from));
	return out;
}

/** Spelling picked for the word at each position. */
export type Picks = ReadonlyArray<string | undefined>;

/**
 * Keeps picks on their words when the text is edited somewhere else: words
 * before and after the edit keep theirs, words that changed lose theirs.
 */
export function carryPicks(before: readonly string[], after: readonly string[], picks: Picks): Picks {
	if (!picks.some(Boolean)) return [];
	let head = 0;
	while (head < before.length && head < after.length && before[head] === after[head]) head++;
	let tail = 0;
	while (tail < before.length - head && tail < after.length - head && before[before.length - 1 - tail] === after[after.length - 1 - tail]) tail++;
	return after.map((_, i) => {
		if (i < head) return picks[i];
		if (i >= after.length - tail) return picks[i - after.length + before.length];
		return undefined;
	});
}

export interface ConvertOptions {
	picks?: Picks;
	/** Lower-case typed word → spelling to use wherever it has no pick of its own. */
	everywhere?: Readonly<Record<string, string>>;
	/** Turn the full stop at the end of a sentence into the danda (।). */
	danda?: boolean;
}

export interface HindiPiece extends Token {
	hindi: string;
}

const cache = new Map<string, string>();

function firstChoice(key: string): string {
	let hit = cache.get(key);
	if (hit === undefined) {
		hit = suggestHindi(key)[0] ?? key;
		if (cache.size > 5000) cache.clear();
		cache.set(key, hit);
	}
	return hit;
}

/** Converts running text and keeps the link between typed words and Hindi words. */
export function convertPieces(text: string, { picks = [], everywhere = {}, danda = true }: ConvertOptions = {}): HindiPiece[] {
	const tokens = tokenize(text);
	return tokens.map((token, i) => {
		if (token.word >= 0) {
			const key = token.typed.toLowerCase();
			return { ...token, hindi: picks[token.word] ?? (has(everywhere, key) ? everywhere[key] : firstChoice(key)) };
		}
		// A stop that ends a sentence, not the one inside 3.5, "..." or a missing space.
		const ends = danda && i > 0 && (i === tokens.length - 1 ? /^\.(?=\s|$)/ : /^\.(?=\s)/).test(token.typed);
		return { ...token, hindi: ends ? `।${token.typed.slice(1)}` : token.typed };
	});
}

export function convertToHindi(text: string, options?: ConvertOptions): string {
	return convertPieces(text, options).map((p) => p.hindi).join("");
}

/** Builds the word index ahead of the first key press. */
export function warmUp(): void {
	lexicon();
}
