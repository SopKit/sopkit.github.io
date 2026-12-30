/**
 * Reads, checks and prints JSON without changing it.
 *
 * `JSON.parse` rounds a number such as 12345678901234567890 and turns 1.0 into 1.
 * Numbers that JavaScript cannot hold exactly are kept here as `LosslessNumber`,
 * and `reprint` never touches a value at all: it only changes the space between tokens.
 */
import { printParseErrorCode, visit } from "jsonc-parser";
import { isLosslessNumber, LosslessNumber, parse, stringify } from "lossless-json";

export { isLosslessNumber };

export interface JsonProblem {
	message: string;
	/** Both count from 1. */
	line: number;
	column: number;
	offset: number;
	length: number;
}

export interface JsonCheck {
	valid: boolean;
	problems: JsonProblem[];
	/** Keys that stand twice in one object. Valid by the grammar, but readers keep only one of the values. */
	duplicates: { key: string; path: string; line: number; column: number; offset: number }[];
	/** Numbers with more digits than a double holds. `read` is what JavaScript and many other readers make of them. */
	rounded: { text: string; read: string; line: number; column: number; offset: number }[];
	objects: number;
	arrays: number;
	keys: number;
	values: number;
	depth: number;
}

const MOST_PROBLEMS = 50;

const REASONS: Record<string, string> = {
	InvalidSymbol: "This word or sign is not allowed here. Only true, false, null, numbers, strings, objects and arrays are values.",
	InvalidNumberFormat: "This number is not written correctly.",
	PropertyNameExpected: "A key in double quotes is expected here.",
	ValueExpected: "A value is expected here.",
	ColonExpected: "A colon is missing after the key.",
	CommaExpected: "A comma is missing before this value.",
	CloseBraceExpected: "A closing brace } is missing.",
	CloseBracketExpected: "A closing bracket ] is missing.",
	EndOfFileExpected: "The document already ended before this point. JSON holds one value.",
	InvalidCommentToken: "Comments are not allowed in JSON.",
	UnexpectedEndOfComment: "This comment never ends.",
	UnexpectedEndOfString: "This string has no closing double quote on the same line.",
	UnexpectedEndOfNumber: "This number stops too early.",
	InvalidUnicode: "\\u needs four hexadecimal digits after it.",
	InvalidEscapeCharacter: "This backslash sequence does not exist in JSON. Write \\\\ for a backslash.",
	InvalidCharacter: "Line breaks, tabs and other control characters inside a string have to be written as \\n, \\t or \\u0000.",
};

function reason(code: string, source: string, offset: number, length: number): string {
	const found = source.slice(offset, offset + Math.max(length, 1));
	const before = source.slice(0, offset).trimEnd().slice(-1);
	if (/^['‘’]/.test(found)) return "Strings and keys need straight double quotes, not single quotes.";
	if (/^[“”]/.test(found)) return "These are curly quotes. JSON needs straight double quotes.";
	if (before === "," && (found === "}" || found === "]")) return "There is a comma before this bracket. The last item must not have one.";
	if (code === "InvalidSymbol") {
		if (/^(?:True|False|None)$/.test(found)) return `${found} is Python. JSON writes ${{ True: "true", False: "false", None: "null" }[found]}.`;
		if (/^(?:undefined|NaN|-?Infinity)$/.test(found)) return `${found} has no form in JSON. Use null or a string.`;
	}
	return REASONS[code] ?? code;
}

/** The digits that count: 24.50, 2.45e1 and 24.5 all give 245. */
const digitsOf = (number: string) => number.replace(/e.*$/i, "").replace(/\D/g, "").replace(/^0+|0+$/g, "");

export function checkJson(source: string): JsonCheck {
	const text = source.replace(/^\ufeff/, "");
	const shift = source.length - text.length;
	const result: JsonCheck = { valid: false, problems: [], duplicates: [], rounded: [], objects: 0, arrays: 0, keys: 0, values: 0, depth: 0 };
	const open: Map<string, true>[] = [];
	let depth = 0;
	const problem = (message: string, offset: number, length: number, line: number, column: number) => {
		const last = result.problems[result.problems.length - 1];
		// One slip often breaks several rules at the same place.
		if (result.problems.length < MOST_PROBLEMS && last?.offset !== offset + shift) result.problems.push({ message, offset: offset + shift, length, line, column });
	};
	try {
		visit(
			text,
			{
				onObjectBegin: () => {
					open.push(new Map());
					result.objects++;
					result.depth = Math.max(result.depth, ++depth);
				},
				onObjectProperty: (key, offset, _length, line, column, path) => {
					result.keys++;
					const keys = open[open.length - 1];
					if (keys?.has(key)) result.duplicates.push({ key, path: pathText([...path(), key]), line: line + 1, column: column + 1, offset: offset + shift });
					keys?.set(key, true);
				},
				onObjectEnd: () => {
					open.pop();
					depth--;
				},
				onArrayBegin: () => {
					result.arrays++;
					result.depth = Math.max(result.depth, ++depth);
				},
				onArrayEnd: () => {
					depth--;
				},
				onLiteralValue: (value, offset, length, line, column) => {
					result.values++;
					if (typeof value !== "number" || length < 5) return;
					const written = text.slice(offset, offset + length);
					if (digitsOf(written) !== digitsOf(String(value))) result.rounded.push({ text: written, read: String(value), line: line + 1, column: column + 1, offset: offset + shift });
				},
				onError: (code, offset, length, line, column) => problem(reason(printParseErrorCode(code), text, offset, length), offset, length, line + 1, column + 1),
			},
			{ disallowComments: true, allowTrailingComma: false },
		);
	} catch {
		problem("The document is nested too deeply to read.", 0, 0, 1, 1);
	}
	if (result.problems.length === 0) {
		// The browser's own reader has the last word.
		try {
			JSON.parse(text);
			result.valid = true;
		} catch (error) {
			problem(error instanceof Error ? error.message : String(error), 0, 0, 1, 1);
		}
	}
	return result;
}

/** One sentence about keys that stand twice in one object, or "" when there are none. `loss` says what happens to them. */
export function repeatedKeysNote(source: string, loss: string): string {
	const { duplicates } = checkJson(source);
	if (!duplicates.length) return "";
	const shown = duplicates.slice(0, 5).map(({ path, line }) => `${path} (line ${line})`).join(", ");
	return `Repeated ${duplicates.length === 1 ? "key" : "keys"}: ${shown}${duplicates.length > 5 ? ` and ${duplicates.length - 5} more` : ""}. ${loss}`;
}

/** items[0].name, with ["…"] for keys that are not plain words. */
export function pathText(path: readonly (string | number)[]): string {
	let output = "$";
	for (const part of path) {
		if (typeof part === "number") output += `[${part}]`;
		else if (/^[\p{ID_Start}$_][\p{ID_Continue}$]*$/u.test(part)) output += `.${part}`;
		else output += `[${JSON.stringify(part)}]`;
	}
	return output;
}

export class JsonError extends Error {
	constructor(readonly problem: JsonProblem) {
		super(`Line ${problem.line}, column ${problem.column}: ${problem.message}`);
		this.name = "JsonError";
	}
}

const exact = (digits: string) => {
	const value = Number(digits);
	return String(value) === digits ? value : new LosslessNumber(digits);
};

/** Digits that JavaScript would round or shorten: 16 or more, a zero at the end of a fraction, an exponent, minus zero. */
const RISKY = /\d[\d.]{15,}|\.\d*0(?!\d)|\d[eE][+\-\d]|-0(?![.\d])/;

/** The parsed value. A number that would change is a LosslessNumber. Of two equal keys the last one counts, as in JSON.parse. */
export function readJson(source: string): unknown {
	const text = source.replace(/^\ufeff/, "");
	if (!text.trim()) throw new Error("Enter some JSON first.");
	try {
		if (!RISKY.test(text)) return JSON.parse(text);
		return parse(text, null, { parseNumber: exact, onDuplicateKey: ({ newValue }) => newValue });
	} catch (error) {
		const first = checkJson(source).problems[0];
		if (first) throw new JsonError(first);
		throw error;
	}
}

/** Prints a value from `readJson`, long numbers included. */
export const writeJson = (value: unknown, space?: string | number): string => stringify(value, undefined, space) ?? "null";

/** A value for a table cell or a text file: strings bare, objects as compact JSON. */
export function cellText(value: unknown): string {
	if (value === null || value === undefined) return "";
	if (typeof value === "string") return value;
	return typeof value === "object" ? writeJson(value) : String(value);
}

export const isBranch = (value: unknown): value is Record<string, unknown> | unknown[] => typeof value === "object" && value !== null && !isLosslessNumber(value);

/**
 * Prints valid JSON again with new spacing. Every string, number and key stays exactly as typed,
 * including escapes such as \u00e9 and repeated keys. An empty indent gives one line.
 */
export function reprint(source: string, indent: string): string {
	const parts: string[] = [];
	const gap = (level: number) => (indent ? `\n${indent.repeat(level)}` : "");
	let level = 0;
	const token = /"(?:[^"\\]|\\.)*"|[{}[\]:,]|[^\s{}[\]:,"]+/gsy;
	const space = /\s*/gy;
	let at = source.charCodeAt(0) === 0xfeff ? 1 : 0;
	let last = "";
	for (;;) {
		space.lastIndex = at;
		at += space.exec(source)?.[0].length ?? 0;
		token.lastIndex = at;
		const found = token.exec(source)?.[0];
		if (found === undefined) break;
		at += found.length;
		if (found === "}" || found === "]") {
			level--;
			if (last !== "{" && last !== "[") parts.push(gap(level));
		} else if (last === "{" || last === "[" || last === ",") {
			parts.push(gap(level));
		}
		parts.push(found);
		if (found === "{" || found === "[") level++;
		if (found === ":" && indent) parts.push(" ");
		last = found;
	}
	return parts.join("");
}
