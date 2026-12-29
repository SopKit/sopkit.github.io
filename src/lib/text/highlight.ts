/** Splits code into coloured pieces for the picture maker. A rough reading, good enough to look at, not a parser. */

export type Tone = "plain" | "comment" | "string" | "number" | "keyword" | "name";
export interface Piece {
	text: string;
	tone: Tone;
}

export const CODE_FAMILIES = ["Detect", "JavaScript, TypeScript", "Java, C, C++, C#, Go", "Python", "HTML, XML", "CSS", "JSON", "SQL", "Shell, YAML", "No colours"] as const;
export type CodeFamily = (typeof CODE_FAMILIES)[number];

const SCRIPT = "abstract as async await break case catch class const continue debugger declare default delete do else enum export extends false finally for from function if implements import in instanceof interface let new null of private protected public readonly return static super switch this throw true try type typeof undefined var void while with yield string number boolean any unknown never";
const SYSTEM = "abstract auto bool boolean break byte case catch chan char class const continue decimal default defer delete do double else enum extends extern false final finally float for foreach func go goto if implements import include in instanceof int int32 int64 interface internal long map namespace new nil null nullptr override package private protected public range return select short sizeof static string struct super switch template this throw throws true try type typedef uint union unsigned using var virtual void volatile while";
const PYTHON = "and as assert async await break class continue def del elif else except False finally for from global if import in is lambda match None nonlocal not or pass raise return self True try while with yield";
const SHELL = "if then else elif fi for while until do done case esac function in return exit export local echo cd sudo true false null yes no";
const SQL = "add all alter and as asc between by case cast column constraint create cross current_date current_timestamp default delete desc distinct drop else end exists false foreign from full group having if in index inner insert interval into is join key left like limit not null offset on or order outer over partition primary references returning right select set table then true union unique update using values view when where with";
const wordSet = (words: string) => new Set(words.split(" "));

const TEXT = String.raw`"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'`;
const NUMBER = String.raw`\b(?:0[xX][\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)\w*\b`;
const WORD = String.raw`[\p{L}_$][\p{L}\p{N}_$]*`;
/** Groups: 1 comment, 2 string, 3 number, 4 word followed by "(", 5 other word. */
const code = (comment: string, strings = TEXT) => new RegExp(`(${comment})|(${strings})|(${NUMBER})|(${WORD})(?=\\s*\\()|(${WORD})`, "gu");

const TONES: Tone[] = ["plain", "comment", "string", "number", "name", "plain"];
const RULES: Record<string, { pattern: RegExp; tones?: Tone[]; words?: Set<string>; anyCase?: boolean }> = {
	"JavaScript, TypeScript": { pattern: code(String.raw`\/\/[^\n]*|\/\*[\s\S]*?\*\/`, `${TEXT}|\`(?:\\\\[\\s\\S]|[^\`\\\\])*\``), words: wordSet(SCRIPT) },
	"Java, C, C++, C#, Go": { pattern: code(String.raw`\/\/[^\n]*|\/\*[\s\S]*?\*\/`, `${TEXT}|\`[^\`]*\``), words: wordSet(SYSTEM) },
	Python: { pattern: code("#[^\\n]*", `"""[\\s\\S]*?"""|'''[\\s\\S]*?'''|${TEXT}`), words: wordSet(PYTHON) },
	SQL: { pattern: code(String.raw`--[^\n]*|\/\*[\s\S]*?\*\/`), words: wordSet(SQL), anyCase: true },
	"Shell, YAML": { pattern: /((?:^|(?<=\s))#[^\n]*)|("(?:\\.|[^"\\])*"|'[^']*')|(\b\d+(?:\.\d+)?\b)|([\w.-]+(?=:(?:\s|$))|(?<=\s)--?[A-Za-z][\w-]*|\$\{?\w+\}?)|([\p{L}_][\p{L}\p{N}_-]*)/gmu, words: wordSet(SHELL) },
	JSON: { pattern: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"(?!\s*:))|(-?\b\d[\d.eE+-]*\b)|("(?:\\.|[^"\\\n])*"(?=\s*:))|(\w+)/g, words: wordSet("true false null") },
	CSS: { pattern: /(\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(#[\da-fA-F]{3,8}\b(?=[^{]*[;}])|-?\b\d+(?:\.\d+)?(?:[a-z]+\b|%)?)|((?<=[{;]\s*)[\w-]+(?=\s*:))|(@[\w-]+|!important)/g, tones: ["plain", "comment", "string", "number", "name", "keyword"] },
	"HTML, XML": { pattern: /(<!--[\s\S]*?-->)|((?<==\s*)(?:"[^"]*"|'[^']*'))|(&#?\w+;)|([\w:@.-]+(?=\s*=\s*["']))|(<\/?[\w:-]+|\/?>|<[!?][^>\s]*)/g, tones: ["plain", "comment", "string", "number", "name", "keyword"] },
};

export function guessFamily(source: string): CodeFamily {
	const text = source.trim();
	if (/^[[{]/.test(text)) {
		try {
			JSON.parse(text);
			return "JSON";
		} catch {
			/* Not JSON, so look further. */
		}
	}
	if (/^<(?:!|\?|[a-z][\w-]*[\s>/])/i.test(text)) return "HTML, XML";
	if (/^\s*(?:select|insert into|update|delete from|create (?:table|view|index)|alter table|with \w+ as)\b/i.test(text)) return "SQL";
	if (/^#!|^\s*(?:sudo|apt|npm|git|curl|docker|cd|echo) /m.test(text)) return "Shell, YAML";
	if (/^\s*(?:def \w+\(.*:|from [\w.]+ import |import \w+$|class \w+.*:$|elif |print\()/m.test(text)) return "Python";
	if (/^\s*(?:#include|package \w+|using [\w.]+;|public (?:class|static)|func \w+\(|namespace )/m.test(text)) return "Java, C, C++, C#, Go";
	if (/^[^{};=()]*\{\s*(?:\/\*[\s\S]*?\*\/\s*)?[\w-]+\s*:[^{}]*;?\s*\}/.test(text) || /^@(?:media|import|font-face|keyframes)/m.test(text)) return "CSS";
	if (/\b(?:const|let|var|function|return|import|export)\b|=>|;\s*$/m.test(text)) return "JavaScript, TypeScript";
	if (/^[\w.-]+:(?:\s|$)/m.test(text)) return "Shell, YAML";
	return "No colours";
}

/** Pieces for each line. Joined, they are the code again. */
export function colourCode(source: string, family: CodeFamily = "Detect"): Piece[][] {
	const rule = RULES[family === "Detect" ? guessFamily(source) : family];
	const pieces: Piece[] = [];
	let from = 0;
	if (rule) {
		for (const match of source.matchAll(rule.pattern)) {
			const [text] = match;
			if (!text) continue;
			const group = match.slice(1).findIndex((part) => part !== undefined) + 1;
			const known = rule.words?.has(rule.anyCase ? text.toLowerCase() : text) && group >= 4;
			const tone = known ? "keyword" : (rule.tones ?? TONES)[group];
			if (match.index > from) pieces.push({ text: source.slice(from, match.index), tone: "plain" });
			pieces.push({ text, tone });
			from = match.index + text.length;
		}
	}
	pieces.push({ text: source.slice(from), tone: "plain" });
	const lines: Piece[][] = [[]];
	for (const { text, tone } of pieces) {
		text.split("\n").forEach((part, index) => {
			if (index) lines.push([]);
			if (part) lines[lines.length - 1].push({ text: part, tone });
		});
	}
	return lines;
}
