/** Takes the packaging off a chatbot answer: fences, chat phrases, odd characters, and JSON inside prose. */
import { markdownToPlain } from "../text/markdown";

export interface CleanOptions {
	fences: boolean;
	chatLines: boolean;
	characters: boolean;
	quotes: boolean;
	dashes: boolean;
	bullets: boolean;
	blankLines: boolean;
	markdown: boolean;
}

const FENCE = /^([ \t]*)(`{3,}|~{3,})[^\n]*\n([\s\S]*?)^[ \t]*\2[`~]*[ \t]*$/gm;
const SPEAKER = /^\s*(?:assistant|ai|bot|chatgpt|claude|gemini|gpt(?:-?[\w.]+)?|copilot)\s*[:：]\s*/i;
/** A short first paragraph that only announces the answer. */
const OPENING = /^(?:sure|certainly|of course|absolutely|great question|good question|happy to help|okay|ok|got it|here(?:'|’)?s|here (?:is|are))\b[^\n]{0,200}[:!.]$/i;
const CLOSING = /^["“]?(?:let me know|i hope this|hope this helps|feel free to|would you like me|do you want me|if you(?:'|’)?d like|if you would like|if you want, i|is there anything else|want me to)\b[^\n]{0,300}$/i;
/** Zero-width space, word joiner, soft hyphen, byte order mark. The joiners inside emoji and Indic words stay. */
const INVISIBLE = /[\u200B\u2060\u00AD\uFEFF]/g;
const ODD_SPACES = /[\u00A0\u202F\u2007\u2009\u200A]/g;

export function cleanOutput(input: string, options: CleanOptions): { text: string; changes: string[] } {
	const changes: string[] = [];
	let text = input.replace(/\r\n?/g, "\n");
	const count = (amount: number, one: string, many: string) => {
		if (amount) changes.push(`${amount.toLocaleString("en-US")} ${amount === 1 ? one : many}`);
	};
	if (options.characters) {
		count(text.match(INVISIBLE)?.length ?? 0, "invisible character removed", "invisible characters removed");
		text = text.replace(INVISIBLE, "");
		count(text.match(ODD_SPACES)?.length ?? 0, "special space made ordinary", "special spaces made ordinary");
		text = text.replace(ODD_SPACES, " ");
	}
	if (options.chatLines) {
		let removed = 0;
		const drop = (next: string) => {
			if (next !== text) removed++;
			text = next;
		};
		drop(text.replace(SPEAKER, ""));
		const parts = text.trim().split(/\n[^\S\n]*\n/);
		if (parts.length > 1 && OPENING.test(parts[0].trim())) drop(parts.slice(1).join("\n\n"));
		const rest = text.trim().split(/\n[^\S\n]*\n/);
		if (rest.length > 1 && CLOSING.test(rest[rest.length - 1].trim())) drop(rest.slice(0, -1).join("\n\n"));
		count(removed, "chat phrase removed", "chat phrases removed");
	}
	if (options.markdown) {
		const plain = markdownToPlain(text);
		if (plain !== text.trim()) changes.push("Markdown marks removed");
		text = plain;
	} else if (options.fences) {
		let fences = 0;
		text = text.replace(FENCE, (_, _indent, _mark, body: string) => {
			fences++;
			return body.replace(/\n$/, "");
		});
		count(fences, "code fence removed", "code fences removed");
	}
	if (options.quotes) {
		const curly = /[\u201C\u201D\u201E\u2018\u2019]/g;
		count(text.match(curly)?.length ?? 0, "curly quote straightened", "curly quotes straightened");
		text = text.replace(/[\u201C\u201D\u201E]/g, '"').replace(/[\u2018\u2019]/g, "'");
	}
	if (options.dashes) {
		count(text.match(/\u2014/g)?.length ?? 0, "em dash replaced", "em dashes replaced");
		text = text.replace(/[^\S\n]*\u2014[^\S\n]*/g, " - ");
	}
	if (options.bullets) {
		const marks = /^([^\S\n]*)[*•‣▪◦][^\S\n]+/gm;
		count(text.match(marks)?.length ?? 0, "bullet changed to -", "bullets changed to -");
		text = text.replace(marks, "$1- ");
	}
	if (options.blankLines) {
		const extra = /\n[^\S\n]*\n(?:[^\S\n]*\n)+/g;
		count(text.match(extra)?.length ?? 0, "run of blank lines shortened", "runs of blank lines shortened");
		text = text.replace(extra, "\n\n").replace(/[^\S\n]+$/gm, "");
	}
	return { text: text.replace(/^(?:[^\S\n]*\n)+|\s+$/g, ""), changes };
}

/* -------------------------------------------------------------------- JSON */

/** The bracketed parts of a text, outermost only, with strings respected. */
function bracketed(text: string): { parts: string[]; unclosed: number } {
	const parts: string[] = [];
	let unclosed = 0;
	for (let start = 0; start < text.length; start++) {
		if (text[start] !== "{" && text[start] !== "[") continue;
		const stack: string[] = [];
		let inString = false;
		let end = -1;
		for (let index = start; index < text.length; index++) {
			const sign = text[index];
			if (inString) {
				if (sign === "\\") index++;
				else if (sign === '"') inString = false;
			} else if (sign === '"') inString = true;
			else if (sign === "{" || sign === "[") stack.push(sign === "{" ? "}" : "]");
			else if (sign === "}" || sign === "]") {
				if (stack.pop() !== sign) break;
				if (!stack.length) {
					end = index;
					break;
				}
			}
		}
		if (end >= 0) {
			parts.push(text.slice(start, end + 1));
			start = end;
		} else unclosed = Math.max(unclosed, stack.length);
	}
	return { parts, unclosed };
}

/** The slips models make most: a comma before a closing bracket, comments, and Python's words. Text inside strings is left alone. */
export function repairJson(source: string): string {
	return source
		.split(/("(?:[^"\\]|\\.)*")/)
		.map((part, index) =>
			index % 2
				? part
				: part
						.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, "")
						.replace(/\bTrue\b/g, "true")
						.replace(/\bFalse\b/g, "false")
						.replace(/\b(?:None|undefined|NaN)\b/g, "null"),
		)
		.join("")
		.replace(/("(?:[^"\\]|\\.)*")|,(\s*[}\]])/g, (whole, string: string | undefined, rest: string | undefined) => (string ? string : (rest ?? whole)));
}

/** The largest JSON object or list in the text, indented. */
export function extractJson(input: string): { json: string; repaired: boolean; found: number } {
	const text = input.replace(INVISIBLE, "");
	const { parts, unclosed } = bracketed(text);
	let best: { json: string; repaired: boolean } | undefined;
	let found = 0;
	let problem = "";
	for (const part of parts) {
		for (const [candidate, repaired] of [[part, false], [repairJson(part), true], [repairJson(part.replace(/[\u201C\u201D]/g, '"')), true]] as const) {
			try {
				const json = JSON.stringify(JSON.parse(candidate), null, 2);
				found++;
				if (!best || json.length > best.json.length) best = { json, repaired };
				break;
			} catch (error) {
				problem ||= (error as Error).message;
			}
		}
	}
	if (best) return { ...best, found };
	if (unclosed) throw new Error(`The JSON is cut short: ${unclosed} ${unclosed === 1 ? "bracket is" : "brackets are"} never closed. The model probably reached its output limit.`);
	throw new Error(parts.length ? `The part in brackets is not valid JSON. ${problem}` : "There is no JSON object or list in this text.");
}
