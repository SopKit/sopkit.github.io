/**
 * Built-in Hindi keyboard layouts and the engine that turns key presses into
 * Unicode Devanagari.
 *
 * Key charts: the two official layout charts published by CPCT (Madhya Pradesh),
 * "Devnagari-Inscript-Layout" and "Devnagari-Remington-Layout", on
 * https://www.cpct.mp.gov.in/. Letter positions were cross-checked against the
 * m17n-db and xkeyboard-config layout tables.
 *
 * The rules that join half letters and vowels in Remington GAIL follow the
 * "Remington GAIL (SIL)" keyboard 1.1.2 from https://github.com/keymanapp/keyboards
 * (release/r/remington_gail), used under the MIT License:
 *
 *   Copyright © 2022-2026 SIL Global. Permission is hereby granted, free of
 *   charge, to any person obtaining a copy of this software and associated
 *   documentation files (the "Software"), to deal in the Software without
 *   restriction, including without limitation the rights to use, copy, modify,
 *   merge, publish, distribute, sublicense, and/or sell copies of the Software,
 *   and to permit persons to whom the Software is furnished to do so, subject to
 *   the following conditions: The above copyright notice and this permission
 *   notice shall be included in all copies or substantial portions of the
 *   Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.
 */

import { isPrefixOf } from "./hindi-text";

/**
 * Remington GAIL comes in two typing orders with the same key chart.
 * "remington" is the order of the SIL keyboard: ि after its letter, र् before
 * the letter it sits on. "typewriter" is the order of a typewriter, of Kruti Dev
 * and of the Remington (GAIL) option in Microsoft's Hindi Indic Input 3, whose
 * guide (section 4) says that ि "is typed ahead of consonant or conjunct" and
 * reph "is typed after any consonant or conjunct".
 */
export type LayoutId = "inscript" | "remington" | "typewriter";

export interface KeyPress {
	/** KeyboardEvent.code: the physical key, whatever the system layout is. */
	code: string;
	shift: boolean;
}

export interface KeyDef {
	code: string;
	/** Letter printed on a US/Indian English keyboard. */
	latin: string;
	latinShift: string;
	base: string;
	shift: string;
}

/** Physical rows: [code, unshifted, shifted]. */
const PHYSICAL: ReadonlyArray<ReadonlyArray<readonly [string, string, string]>> = [
	[
		["Backquote", "`", "~"], ["Digit1", "1", "!"], ["Digit2", "2", "@"], ["Digit3", "3", "#"], ["Digit4", "4", "$"],
		["Digit5", "5", "%"], ["Digit6", "6", "^"], ["Digit7", "7", "&"], ["Digit8", "8", "*"], ["Digit9", "9", "("],
		["Digit0", "0", ")"], ["Minus", "-", "_"], ["Equal", "=", "+"],
	],
	[
		["KeyQ", "q", "Q"], ["KeyW", "w", "W"], ["KeyE", "e", "E"], ["KeyR", "r", "R"], ["KeyT", "t", "T"], ["KeyY", "y", "Y"],
		["KeyU", "u", "U"], ["KeyI", "i", "I"], ["KeyO", "o", "O"], ["KeyP", "p", "P"], ["BracketLeft", "[", "{"],
		["BracketRight", "]", "}"], ["Backslash", "\\", "|"],
	],
	[
		["KeyA", "a", "A"], ["KeyS", "s", "S"], ["KeyD", "d", "D"], ["KeyF", "f", "F"], ["KeyG", "g", "G"], ["KeyH", "h", "H"],
		["KeyJ", "j", "J"], ["KeyK", "k", "K"], ["KeyL", "l", "L"], ["Semicolon", ";", ":"], ["Quote", "'", '"'],
	],
	[
		["KeyZ", "z", "Z"], ["KeyX", "x", "X"], ["KeyC", "c", "C"], ["KeyV", "v", "V"], ["KeyB", "b", "B"], ["KeyN", "n", "N"],
		["KeyM", "m", "M"], ["Comma", ",", "<"], ["Period", ".", ">"], ["Slash", "/", "?"],
	],
];

/** Output per key, same order as PHYSICAL. */
const INSCRIPT: ReadonlyArray<readonly [string[], string[]]> = [
	[
		["ॊ", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "ृ"],
		["ऒ", "ऍ", "ॅ", "्र", "र्", "ज्ञ", "त्र", "क्ष", "श्र", "(", ")", "ः", "ऋ"],
	],
	[
		["ौ", "ै", "ा", "ी", "ू", "ब", "ह", "ग", "द", "ज", "ड", "़", "ॉ"],
		["औ", "ऐ", "आ", "ई", "ऊ", "भ", "ङ", "घ", "ध", "झ", "ढ", "ञ", "ऑ"],
	],
	[
		["ो", "े", "्", "ि", "ु", "प", "र", "क", "त", "च", "ट"],
		["ओ", "ए", "अ", "इ", "उ", "फ", "ऱ", "ख", "थ", "छ", "ठ"],
	],
	[
		["ॆ", "ं", "म", "न", "व", "ल", "स", ",", ".", "य"],
		["ऎ", "ँ", "ण", "ऩ", "ऴ", "ळ", "श", "ष", "।", "य़"],
	],
];

/** Symbols follow the CPCT chart; the three keys it leaves blank (- \ and |) follow the SIL keyboard. */
const REMINGTON: ReadonlyArray<readonly [string[], string[]]> = [
	[
		["़", "१", "२", "३", "४", "५", "६", "७", "८", "९", "०", ";", "ृ"],
		["द्य", "।", "/", "ः", "?", "-", "‘", "’", "द्ध", "त्र", "ऋ", ".", "्"],
	],
	[
		["ु", "ू", "म", "त", "ज", "ल", "न", "प", "व", "च", "ख्", ",", "("],
		["फ", "ॅ", "म्", "त्", "ज्", "ल्", "न्", "प्", "व्", "च्", "क्ष्", "द्व", ")"],
	],
	[
		["ं", "े", "क", "ि", "ह", "ी", "र", "ा", "स", "य", "श्"],
		["ा", "ै", "क्", "थ्", "ळ", "भ्", "श्र", "ज्ञ", "स्", "रू", "ष्"],
	],
	[
		["्र", "ग", "ब", "अ", "इ", "द", "उ", "ए", "ण्", "ध्"],
		["र्", "ग्", "ब्", "ट", "ठ", "छ", "ड", "ढ", "झ", "घ्"],
	],
];

function buildRows(output: ReadonlyArray<readonly [string[], string[]]>): KeyDef[][] {
	return PHYSICAL.map((row, r) =>
		row.map(([code, latin, latinShift], c) => ({
			code,
			latin,
			latinShift,
			base: output[r][0][c].normalize("NFC"),
			shift: output[r][1][c].normalize("NFC"),
		})),
	);
}

export const LAYOUTS: Record<LayoutId, { id: LayoutId; name: string; rows: KeyDef[][] }> = {
	inscript: { id: "inscript", name: "Inscript", rows: buildRows(INSCRIPT) },
	remington: { id: "remington", name: "Remington GAIL", rows: buildRows(REMINGTON) },
	typewriter: { id: "typewriter", name: "Remington GAIL", rows: buildRows(REMINGTON) },
};

const KEY_INDEX: Record<LayoutId, Map<string, KeyDef>> = {
	inscript: new Map(LAYOUTS.inscript.rows.flat().map((k) => [k.code, k])),
	remington: new Map(LAYOUTS.remington.rows.flat().map((k) => [k.code, k])),
	typewriter: new Map(LAYOUTS.typewriter.rows.flat().map((k) => [k.code, k])),
};

export function keyDef(layout: LayoutId, code: string): KeyDef | undefined {
	return KEY_INDEX[layout].get(code);
}

/** Finds the key that prints `char` on an English keyboard, for devices that do not report key codes. */
export function pressFromChar(layout: LayoutId, char: string): KeyPress | null {
	for (const def of LAYOUTS[layout].rows.flat()) {
		if (def.latin === char) return { code: def.code, shift: false };
		if (def.latinShift === char) return { code: def.code, shift: true };
	}
	return null;
}

/** Text already before the caret + key → what the pair turns into. Longest match wins. */
const REMINGTON_JOINS: ReadonlyArray<readonly [before: string, key: string, after: string]> = [
	["अ", "ा", "आ"],
	["आ", "ॅ", "ऑ"],
	["आ", "े", "ओ"],
	["आ", "ै", "औ"],
	["इ", "र्", "ई"],
	["उ", "ु", "ऊ"],
	["ए", "ॅ", "ऍ"],
	["ए", "े", "ऐ"],
	["ा", "ॅ", "ॉ"],
	["ा", "े", "ो"],
	["ा", "ै", "ौ"],
	["ॅ", "ं", "ँ"],
	["ं", "ॅ", "ँ"],
	["ॅ", "ा", "ँ"],
	["ॉ", "ं", "ाँ"],
	["।", "।", "॥"],
	["ृ", "ृ", "ॄ"],
	["‘", "‘", "“"],
	["’", "’", "”"],
];

const LETTER = "[\\u0915-\\u0939]\\u093C?";
const HALVES = new RegExp(`^(?:${LETTER}\\u094D)+$`);
const CLUSTER = new RegExp(`^(?:${LETTER}\\u094D)*${LETTER}$`);
const ENDS_IN_HALF = new RegExp(`${LETTER}\\u094D$`);
const ENDS_IN_LETTER_I = new RegExp(`${LETTER}\\u093F$`);
/** The last written syllable: letters joined by halants, then matras, then dots. */
const LAST_SYLLABLE = new RegExp(`(?:${LETTER}\\u094D)*${LETTER}[\\u093E-\\u094C]*[\\u0901-\\u0903]*$`);

/** ि waiting for its letter, shown on a dotted circle. */
export const WAITING_I = "\u25CCि";

/** The typewriter-order rules. Returns null when the ordinary rules apply. */
function applyTypewriterKey(before: string, key: string): string | null {
	if (key === "ि") return before + WAITING_I;
	if (before.endsWith(WAITING_I)) {
		const start = before.slice(0, -WAITING_I.length);
		if (key === "ा" && ENDS_IN_HALF.test(start)) return `${start.slice(0, -1)}ि`;
		if (key !== "र्" && HALVES.test(key)) return start + key + WAITING_I;
		if (CLUSTER.test(key)) return `${start}${key}ि`;
		return null;
	}
	if (ENDS_IN_LETTER_I.test(before)) {
		const start = before.slice(0, -1);
		// ि ट ् ट: the halant shows that the letter was only the first half.
		if (key === "्") return start + key + WAITING_I;
		if (key === "्र" || key === "़") return `${start}${key}ि`;
	}
	if (key === "र्") {
		const at = before.search(LAST_SYLLABLE);
		if (at !== -1) return before.slice(0, at) + key + before.slice(at);
	}
	return null;
}

/**
 * Applies one key press to the text before the caret and returns the new text.
 * Returns null when the key is not part of the layout.
 */
export function applyKey(layout: LayoutId, before: string, press: KeyPress): string | null {
	const def = keyDef(layout, press.code);
	if (!def) return null;
	const key = press.shift ? def.shift : def.base;
	if (layout === "typewriter") {
		const moved = applyTypewriterKey(before, key);
		if (moved !== null) return moved.normalize("NFC");
	}
	if (layout !== "inscript") {
		// The vertical stroke completes a half letter: ख् + ा → ख.
		if (key === "ा" && /[\u0904-\u0939]\u093C?\u094D$/.test(before)) return before.slice(0, -1);
		// The same key is a colon after a number, a mark or a space, and visarga after a letter.
		if (key === "ः" && (before === "" || /[\s0-9०-९;,()/*\-‘’“”!]$/.test(before))) return `${before}:`;
		for (const [tail, k, joined] of REMINGTON_JOINS) {
			if (k === key && before.endsWith(tail)) return before.slice(0, -tail.length) + joined;
		}
	}
	return (before + key).normalize("NFC");
}

/** Replays key presses from an empty box. */
export function typeKeys(layout: LayoutId, keys: KeyPress[], start = ""): string {
	return keys.reduce((text, key) => applyKey(layout, text, key) ?? text, start);
}

/** One per key press, plus a little for Shift, so a plain key wins a tie. */
const effort = (keys: KeyPress[]) => keys.reduce((sum, k) => sum + (k.shift ? 1.1 : 1), 0);

/**
 * Letters or clusters a layout can produce, with the ways to type each one,
 * easiest first. Some need a second way: ँ is Shift+W then A after most
 * letters, but after ए that would first turn into ऍ, so it is A then Shift+W.
 */
const unitCache: Partial<Record<LayoutId, Map<string, KeyPress[][]>>> = {};
const WAYS = 3;

function unitsFor(layout: LayoutId): Map<string, KeyPress[][]> {
	const cached = unitCache[layout];
	if (cached) return cached;
	const units = new Map<string, KeyPress[][]>();
	const singles: Array<{ press: KeyPress; out: string }> = [];
	const add = (text: string, keys: KeyPress[]) => {
		const ways = units.get(text) ?? [];
		if (ways.length >= WAYS && effort(ways[ways.length - 1]) <= effort(keys)) return false;
		units.set(text, [...ways, keys].sort((a, b) => effort(a) - effort(b)).slice(0, WAYS));
		return true;
	};
	for (const def of LAYOUTS[layout].rows.flat()) {
		for (const shift of [false, true]) {
			const press = { code: def.code, shift };
			const out = shift ? def.shift : def.base;
			singles.push({ press, out });
			add(out, [press]);
		}
	}
	// Sequences whose result is not just the two outputs side by side.
	let frontier: Array<[string, KeyPress[]]> = [...units.entries()].flatMap(([text, ways]) =>
		ways.map((keys): [string, KeyPress[]] => [text, keys]),
	);
	for (let depth = 0; depth < 3 && frontier.length > 0; depth++) {
		const next: Array<[string, KeyPress[]]> = [];
		for (const [text, keys] of frontier) {
			for (const { press, out } of singles) {
				const joined = applyKey(layout, text, press);
				if (!joined || joined === text + out) continue;
				const seq = [...keys, press];
				if (add(joined, seq)) next.push([joined, seq]);
			}
		}
		frontier = next;
	}
	unitCache[layout] = units;
	return units;
}

/** Private-use marks for the two keys that are typed out of spoken order. */
const I_KEY = "\uE000";
const REPH_KEY = "\uE001";
const SYLLABLES = new RegExp(`(र्(?=[\\u0915-\\u0939]))?((?:${LETTER}\\u094D)*${LETTER})([\\u093E-\\u094C]*)`, "g");

/** The word in the order a typewriter types it: ि before its letters, र् after the letters and matra. */
function typewriterOrder(word: string): string {
	return (
		word
			.normalize("NFC")
			// Half letters that still have ि waiting behind them.
			.replace(new RegExp(`((?:${LETTER}\\u094D)*)${WAITING_I}`, "g"), `${I_KEY}$1`)
			.replace(SYLLABLES, (_, reph: string | undefined, letters: string, matras: string) => {
				const early = matras.startsWith("ि");
				return (early ? I_KEY : "") + letters + (early ? matras.slice(1) : matras) + (reph ? REPH_KEY : "");
			})
	);
}

/** Keys for text already in typewriter order. */
function planTypewriter(ordered: string): KeyPress[] | null {
	const keys: KeyPress[] = [];
	for (const part of ordered.split(new RegExp(`([${I_KEY}${REPH_KEY}])`))) {
		if (part === "") continue;
		const plan = part === I_KEY ? planKeys("remington", "ि") : part === REPH_KEY ? planKeys("remington", "र्") : planKeys("remington", part);
		if (!plan) return null;
		keys.push(...plan);
	}
	return keys;
}

/** Whether what has been typed of a word so far can still become that word on this layout. */
export function isOnTheWay(layout: LayoutId | null, partial: string, expected: string): boolean {
	if (layout === "typewriter" ? isPrefixOf(typewriterOrder(partial), typewriterOrder(expected)) : isPrefixOf(partial, expected)) return true;
	// Remington builds some letters in steps that are letters themselves: दा on the way to दो.
	if (layout === null || layout === "inscript") return false;
	const next = nextPress(layout, partial, expected);
	return next !== null && next !== "backspace";
}

/**
 * Easiest key sequence that turns `from` into `word` on this layout, or null
 * when the layout cannot type it. `from` must be the start of `word`; on the
 * typewriter order it may also be a state on the way, such as धम for धर्म.
 */
export function planKeys(layout: LayoutId, word: string, from = ""): KeyPress[] | null {
	const target = word.normalize("NFC");
	if (layout === "typewriter") {
		const ordered = typewriterOrder(target);
		const done = typewriterOrder(from);
		const rests = [ordered.startsWith(done) ? ordered.slice(done.length) : null, target.startsWith(from) ? typewriterOrder(target.slice(from.length)) : null];
		for (const rest of rests) {
			const plan = rest === null ? null : planTypewriter(rest);
			if (plan && typeKeys(layout, plan, from) === target) return plan;
		}
		return null;
	}
	if (!target.startsWith(from)) return null;
	const units = unitsFor(layout);
	let longest = 0;
	for (const unit of units.keys()) longest = Math.max(longest, unit.length);
	const best: Array<KeyPress[] | null> = new Array(target.length + 1).fill(null);
	best[from.length] = [];
	for (let p = from.length; p < target.length; p++) {
		const sofar = best[p];
		if (!sofar) continue;
		for (let len = 1; len <= longest && p + len <= target.length; len++) {
			for (const keys of units.get(target.slice(p, p + len)) ?? []) {
				const old = best[p + len];
				if (old && effort(old) <= effort(sofar) + effort(keys)) break;
				// Replay it: a key can join with the letter before it (इ + र् becomes ई).
				if (typeKeys(layout, keys, target.slice(0, p)) !== target.slice(0, p + len)) continue;
				best[p + len] = [...sofar, ...keys];
				break;
			}
		}
	}
	return best[target.length];
}

/** What to press next: a key, the space bar, Backspace (the word has gone wrong) or nothing known. */
export type NextPress = KeyPress | "space" | "backspace" | null;

/** null means that the layout has no key for the next letter. */
export function nextPress(layout: LayoutId, partial: string, expected: string): NextPress {
	const want = expected.normalize("NFC");
	const got = partial.normalize("NFC");
	if (got === want) return "space";
	// On the planned path, including half-way states such as ख् on the way to ख.
	const plan = planKeys(layout, want);
	if (plan) {
		let text = "";
		for (const key of plan) {
			if (text === got) return key;
			text = applyKey(layout, text, key) ?? text;
		}
	}
	const rest = planKeys(layout, want, got);
	if (rest) return rest[0];
	if (want.startsWith(got) && layout !== "typewriter") return null;
	// Off the planned path, but one more key can still join up: ं + ॅ → ँ.
	for (const def of LAYOUTS[layout].rows.flat()) {
		for (const shift of [false, true]) {
			const press = { code: def.code, shift };
			const joined = applyKey(layout, got, press);
			if (joined && joined !== got + (shift ? def.shift : def.base) && planKeys(layout, want, joined)) return press;
		}
	}
	return "backspace";
}

/** Characters in the text that this layout has no key for. */
export function missingCharacters(layout: LayoutId, text: string): string[] {
	// Both Remington orders have the same keys; in typewriter order ि alone is not a finished text.
	if (layout === "typewriter") return missingCharacters("remington", text);
	const missing = new Set<string>();
	for (const word of new Set(text.normalize("NFC").split(/\s+/))) {
		if (word === "" || planKeys(layout, word)) continue;
		for (const ch of word) if (!planKeys(layout, ch)) missing.add(ch);
	}
	return [...missing];
}

/** "Shift+K" / "K" as printed on an English keyboard. */
export function keyLabel(layout: LayoutId, press: KeyPress): string {
	const def = keyDef(layout, press.code);
	if (!def) return press.code;
	return press.shift ? `Shift+${def.latin.toUpperCase()}` : def.latin.toUpperCase();
}
