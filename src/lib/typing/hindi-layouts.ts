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

export type LayoutId = "inscript" | "remington";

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
};

const KEY_INDEX: Record<LayoutId, Map<string, KeyDef>> = {
	inscript: new Map(LAYOUTS.inscript.rows.flat().map((k) => [k.code, k])),
	remington: new Map(LAYOUTS.remington.rows.flat().map((k) => [k.code, k])),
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

/**
 * Applies one key press to the text before the caret and returns the new text.
 * Returns null when the key is not part of the layout.
 */
export function applyKey(layout: LayoutId, before: string, press: KeyPress): string | null {
	const def = keyDef(layout, press.code);
	if (!def) return null;
	const key = press.shift ? def.shift : def.base;
	if (layout === "remington") {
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

/**
 * Easiest key sequence that turns `from` into `word` on this layout, or null
 * when the layout cannot type it. `from` must be the start of `word`.
 */
export function planKeys(layout: LayoutId, word: string, from = ""): KeyPress[] | null {
	const target = word.normalize("NFC");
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
	if (want.startsWith(got)) return planKeys(layout, want, got)?.[0] ?? null;
	return "backspace";
}

/** Characters in the text that this layout has no key for. */
export function missingCharacters(layout: LayoutId, text: string): string[] {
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
