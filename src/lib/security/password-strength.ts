/**
 * How many guesses an attacker needs for a password, estimated the way Dropbox
 * described for zxcvbn (Wheeler, USENIX Security 2016): find the patterns people
 * use, count the guesses for each, and take the cheapest way to build the whole
 * password from them. Everything that fits no pattern counts 10 guesses a
 * character. Runs on the visitor's device and sends nothing.
 */
import { commonPasswordRank } from "./common-passwords";
import { CHARACTER_SETS, describeSeconds, guessingTime } from "./passwords";

export type PatternKind = "common" | "word" | "keyboard" | "sequence" | "repeat" | "year" | "date" | "random";

export interface Pattern {
	kind: PatternKind;
	/** Positions in the password, both included. */
	start: number;
	end: number;
	guesses: number;
	/** For the visitor; never contains the matched text for a common password. */
	note?: string;
}

const RANDOM_GUESSES = 10;
/** Guesses for a pattern shorter than the password never fall below these, so splitting hairs does not pay. */
const MIN_PART_ONE = 10;
const MIN_PART_MORE = 50;
const MAX_LENGTH = 100;

const LEET: Record<string, string> = { "@": "a", "4": "a", "8": "b", "(": "c", "3": "e", "6": "g", "1": "i", "!": "i", "|": "l", "0": "o", $: "s", "5": "s", "7": "t", "+": "t", "2": "z" };
/** 1 is as often an l as an i. */
const LEET_L: Record<string, string> = { ...LEET, "1": "l", "!": "l" };

const ROWS = ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./", "1qaz2wsx3edc4rfv5tgb6yhn7ujm8ik,9ol.0p;/", "qazwsxedcrfvtgbyhnujmikolp", "741852963", "147258369"];
const LINES = [...ROWS, ...ROWS.map((row) => Array.from(row).reverse().join(""))];

function factorial(n: number): number {
	let result = 1;
	for (let i = 2; i <= n; i++) result *= i;
	return result;
}

function capitalVariations(text: string): number {
	const upper = (text.match(/[A-Z]/g) ?? []).length;
	const lower = (text.match(/[a-z]/g) ?? []).length;
	if (upper === 0) return 1;
	// One capital in front or at the end, or all capitals, are what everybody tries first.
	if (lower === 0 || /^[A-Z][^A-Z]*$/.test(text) || /^[^A-Z]*[A-Z]$/.test(text)) return 2;
	let variations = 0;
	for (let i = 1; i <= Math.min(upper, lower); i++) {
		variations += factorial(upper + lower) / (factorial(i) * factorial(upper + lower - i));
	}
	return Math.max(2, variations);
}

function unleet(text: string, table: Record<string, string>): { plain: string; swaps: number } {
	let swaps = 0;
	const plain = Array.from(text, (char) => {
		if (!table[char]) return char;
		swaps++;
		return table[char];
	}).join("");
	return { plain, swaps };
}

function dictionaryPatterns(password: string, words: ReadonlySet<string>): Pattern[] {
	const found: Pattern[] = [];
	for (let start = 0; start < password.length; start++) {
		for (let end = start + 2; end < password.length; end++) {
			const part = password.slice(start, end + 1);
			if (part.length > 24) break;
			const lower = part.toLowerCase();
			const forms = [
				{ plain: lower, factor: 1, how: "" },
				{ plain: Array.from(lower).reverse().join(""), factor: 2, how: " written backwards" },
				...[LEET, LEET_L].map((table) => {
					const { plain, swaps } = unleet(lower, table);
					return { plain, factor: swaps > 0 ? 2 ** Math.min(swaps, 3) : 0, how: " with swapped letters, such as @ for a" };
				}),
			];
			let best: Pattern | null = null;
			for (const { plain, factor, how } of forms) {
				if (factor === 0) continue;
				const rank = plain.length >= 4 || (plain === lower && start === 0 && end === password.length - 1) ? commonPasswordRank(plain) : 0;
				const isWord = words.has(plain);
				if (!rank && !isWord) continue;
				const base = Math.min(rank || Number.POSITIVE_INFINITY, isWord ? words.size : Number.POSITIVE_INFINITY);
				const guesses = base * factor * capitalVariations(part);
				if (best && best.guesses <= guesses) continue;
				best = {
					kind: rank ? "common" : "word",
					start,
					end,
					guesses,
					note: rank
						? `Characters ${start + 1} to ${end + 1} are one of the 10,000 most common passwords${how}.`
						: `Characters ${start + 1} to ${end + 1} are an ordinary word${how}.`,
				};
			}
			if (best) found.push(best);
		}
	}
	return found;
}

function keyboardPatterns(password: string): Pattern[] {
	const found: Pattern[] = [];
	const lower = password.toLowerCase();
	for (let start = 0; start < lower.length - 2; start++) {
		let longest = 0;
		for (const line of LINES) {
			let size = 0;
			while (start + size < lower.length && line.includes(lower.slice(start, start + size + 1))) size++;
			longest = Math.max(longest, size);
		}
		if (longest < 4) continue;
		const end = start + longest - 1;
		found.push({
			kind: "keyboard",
			start,
			end,
			// A starting key, a direction and a length.
			guesses: 50 * LINES.length * longest * capitalVariations(password.slice(start, end + 1)),
			note: `Characters ${start + 1} to ${end + 1} follow a line of keys on the keyboard.`,
		});
	}
	return found;
}

function sequencePatterns(password: string): Pattern[] {
	const found: Pattern[] = [];
	let start = 0;
	while (start < password.length - 1) {
		const step = password.charCodeAt(start + 1) - password.charCodeAt(start);
		let end = start + 1;
		while (end + 1 < password.length && password.charCodeAt(end + 1) - password.charCodeAt(end) === step) end++;
		if (end - start >= 2 && Math.abs(step) >= 1 && Math.abs(step) <= 2 && /^(?:[a-z]+|[A-Z]+|\d+)$/.test(password.slice(start, end + 1))) {
			const first = password[start];
			const base = "aAzZ019".includes(first) ? 4 : /\d/.test(first) ? 10 : 26;
			found.push({
				kind: "sequence",
				start,
				end,
				guesses: base * (step < 0 ? 2 : 1) * Math.abs(step) * (end - start + 1),
				note: `Characters ${start + 1} to ${end + 1} count up or down, like abc or 321.`,
			});
		}
		start = end;
	}
	return found;
}

function repeatPatterns(password: string, words: ReadonlySet<string>): Pattern[] {
	const found: Pattern[] = [];
	for (const match of password.matchAll(/(.+?)\1+/g)) {
		const [text, block] = match;
		if (text.length < 3) continue;
		const times = text.length / block.length;
		found.push({
			kind: "repeat",
			start: match.index,
			end: match.index + text.length - 1,
			guesses: guessesFor(block, words).guesses * times,
			note: `Characters ${match.index + 1} to ${match.index + text.length} repeat the same ${block.length === 1 ? "character" : "part"} ${times} times.`,
		});
	}
	return found;
}

function datePatterns(password: string): Pattern[] {
	const found: Pattern[] = [];
	for (const match of password.matchAll(/(?=((?:19|20)\d\d))/g)) {
		found.push({
			kind: "year",
			start: match.index,
			end: match.index + 3,
			guesses: 150,
			note: `Characters ${match.index + 1} to ${match.index + 4} look like a year.`,
		});
	}
	for (let start = 0; start < password.length; start++) {
		const match = /^(\d{1,2})([-/._]?)(\d{1,2})\2(\d{4}|\d{2})/.exec(password.slice(start));
		if (!match || match[0].length < 6) continue;
		const [a, b] = [Number(match[1]), Number(match[3])];
		const isDate = a >= 1 && b >= 1 && ((a <= 31 && b <= 12) || (a <= 12 && b <= 31));
		if (!isDate) continue;
		found.push({
			kind: "date",
			start,
			end: start + match[0].length - 1,
			// Every day of about 100 years, in two orders.
			guesses: 365 * 100 * 2 * (match[2] ? 4 : 1),
			note: `Characters ${start + 1} to ${start + match[0].length} look like a date.`,
		});
	}
	return found;
}

/**
 * The cheapest sequence of patterns that covers the password. A sequence of n
 * patterns costs n! times the product of their guesses, plus 10,000^(n-1) for
 * not knowing how many there are.
 */
function guessesFor(password: string, words: ReadonlySet<string>): { guesses: number; patterns: Pattern[] } {
	const length = password.length;
	if (length === 0) return { guesses: 1, patterns: [] };
	const candidates = [
		...dictionaryPatterns(password, words),
		...keyboardPatterns(password),
		...sequencePatterns(password),
		...repeatPatterns(password, words),
		...datePatterns(password),
	];
	const endingAt: Pattern[][] = Array.from({ length }, () => []);
	for (const pattern of candidates) {
		const covered = pattern.end - pattern.start + 1;
		const least = covered === length ? 1 : covered === 1 ? MIN_PART_ONE : MIN_PART_MORE;
		endingAt[pattern.end].push({ ...pattern, guesses: Math.max(least, pattern.guesses) });
	}
	interface Step {
		product: number;
		total: number;
		pattern: Pattern;
		previous: Step | null;
	}
	// best[end][n]: cheapest cover of the first end + 1 characters by n patterns.
	const best: Map<number, Step>[] = Array.from({ length }, () => new Map());
	const consider = (pattern: Pattern, count: number, previous: Step | null) => {
		const product = pattern.guesses * (previous?.product ?? 1);
		const total = factorial(count) * product + 10_000 ** (count - 1);
		for (const [otherCount, step] of best[pattern.end]) {
			if (otherCount <= count && step.total <= total) return;
		}
		best[pattern.end].set(count, { product, total, pattern, previous });
	};
	for (let end = 0; end < length; end++) {
		for (const pattern of endingAt[end]) {
			if (pattern.start === 0) consider(pattern, 1, null);
			else for (const [count, step] of best[pattern.start - 1]) consider(pattern, count + 1, step);
		}
		for (let start = 0; start <= end; start++) {
			const size = end - start + 1;
			const random: Pattern = {
				kind: "random",
				start,
				end,
				guesses: Math.max(size === 1 ? MIN_PART_ONE + 1 : MIN_PART_MORE + 1, RANDOM_GUESSES ** size),
			};
			if (start === 0) consider(random, 1, null);
			else {
				for (const [count, step] of best[start - 1]) {
					// Two unexplained stretches next to each other are one stretch.
					if (step.pattern.kind !== "random") consider(random, count + 1, step);
				}
			}
		}
	}
	const last = [...best[length - 1].values()].reduce((a, b) => (b.total < a.total ? b : a));
	const patterns: Pattern[] = [];
	for (let step: Step | null = last; step; step = step.previous) patterns.unshift(step.pattern);
	return { guesses: last.total, patterns };
}

export type Verdict = "Very weak" | "Weak" | "Fair" | "Good" | "Strong";

export interface StrengthReport {
	/** Power of ten of the estimated number of guesses. */
	log10: number;
	/** 0 to 4, with zxcvbn's limits: 10^3, 10^6, 10^8 and 10^10 guesses. */
	score: 0 | 1 | 2 | 3 | 4;
	verdict: Verdict;
	times: { how: string; time: string }[];
	patterns: Pattern[];
	/** When no pattern was found: the fast-rate time if every character was drawn at random. */
	asRandom?: string;
	advice: string[];
	/** Set when only the first characters were looked at. */
	isCut: boolean;
}

const VERDICTS: Verdict[] = ["Very weak", "Weak", "Fair", "Good", "Strong"];
/** Guessing rates that zxcvbn reports, slowest first. */
const RATES: [string, number][] = [
	["On a website that limits attempts (100 an hour)", 100 / 3600],
	["On a website without a limit (10 a second)", 10],
	["Stolen from a site that stores passwords well (10,000 a second)", 1e4],
	["Stolen from a site that stores them badly (10 billion a second)", 1e10],
];

/** Bits if every character was drawn from all the types that occur in the password. */
function randomBits(password: string): number {
	const pool = Object.values(CHARACTER_SETS).reduce(
		(sum, set) => sum + (Array.from(password).some((char) => set.includes(char)) ? set.length : 0),
		0,
	);
	return password.length * Math.log2(Math.max(2, pool));
}

export function checkPassword(password: string, words: ReadonlySet<string>): StrengthReport {
	const looked = password.slice(0, MAX_LENGTH);
	const { guesses, patterns } = guessesFor(looked, words);
	const log10 = Math.log10(Math.max(1, guesses));
	const score = (log10 < 3 ? 0 : log10 < 6 ? 1 : log10 < 8 ? 2 : log10 < 10 ? 3 : 4) as StrengthReport["score"];
	// A year or date hidden in a stretch that was cheaper to count as random is still worth naming.
	const isTaken = (part: Pattern) => patterns.some((other) => other.kind !== "random" && other.start <= part.end && part.start <= other.end);
	const dates = datePatterns(looked).filter((part) => !isTaken(part));
	const shown = [...patterns, ...dates.filter((part, index) => dates.findIndex((other) => other.end >= part.start) === index)];
	const advice: string[] = [];
	if (looked.length < 15) advice.push("Make it longer. NIST asks for at least 15 characters when a password is the only protection.");
	if (patterns.some((part) => part.kind === "common" || part.kind === "word") && log10 < 14) {
		advice.push("Swapping letters for symbols or adding a capital in front hardly helps: guessing programs try that first.");
	}
	if (shown.some((part) => part.kind === "year" || part.kind === "date")) advice.push("Leave out years and dates.");
	if (patterns.some((part) => part.kind === "keyboard" || part.kind === "sequence" || part.kind === "repeat")) {
		advice.push("Avoid keyboard lines, counting and repeated characters.");
	}
	if (score < 4) advice.push("Let a password manager make a random one, or use five or six random words.");
	return {
		log10,
		score,
		verdict: VERDICTS[score],
		times: RATES.map(([how, rate]) => ({ how, time: describeSeconds(guesses / rate) })),
		patterns: shown,
		asRandom: shown.every((part) => part.kind === "random") ? guessingTime(randomBits(looked)) : undefined,
		advice,
		isCut: password.length > MAX_LENGTH,
	};
}
