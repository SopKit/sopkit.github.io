/** Makes JavaScript hard to read, and readable again. The code is parsed and rewritten, never run. */

interface Node {
	type: string;
	start: number;
	end: number;
	[key: string]: unknown;
}

interface Edit {
	start: number;
	end: number;
	text: string;
}

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

async function parseCode(code: string): Promise<Node> {
	const { parsers } = await import("prettier/plugins/babel");
	try {
		// biome-ignore lint/suspicious/noExplicitAny: the parser takes the full options of Prettier, of which it reads none here
		return (await parsers.babel.parse(code, {} as any)) as unknown as Node;
	} catch (error) {
		throw new Error(readableError(error));
	}
}

function readableError(error: unknown): string {
	const problem = error as { message?: string; line?: number; col?: number; loc?: { start?: { line: number; column: number } } };
	// Safari puts a "line" of its own on every error, so it only counts next to the "col" that Terser adds.
	const [line, column] = problem.loc?.start ? [problem.loc.start.line, problem.loc.start.column] : problem.col !== undefined ? [problem.line, problem.col + 1] : [];
	const message = (problem.message ?? String(error)).split("\n")[0].replace(/\s*\(\d+:\d+\)$/, "");
	return `${line ? `Line ${line}, column ${column}: ` : ""}${message}`;
}

/** Calls `visit` for every node, with the node above it and the name of the field it stands in. */
function walk(node: Node, visit: (node: Node, parent: Node | null, field: string) => void, parent: Node | null = null, field = ""): void {
	visit(node, parent, field);
	for (const [key, value] of Object.entries(node)) {
		if (key === "loc" || key === "extra" || key === "comments" || key === "tokens" || key === "errors" || key === "range") continue;
		for (const child of Array.isArray(value) ? value : [value]) {
			if (child && typeof child === "object" && typeof (child as Node).type === "string" && typeof (child as Node).start === "number") walk(child as Node, visit, node, key);
		}
	}
}

function apply(code: string, edits: Edit[]): string {
	let result = "";
	let done = 0;
	for (const edit of edits.sort((a, b) => a.start - b.start || a.end - b.end)) {
		if (edit.start < done) continue;
		result += code.slice(done, edit.start) + edit.text;
		done = edit.end;
	}
	return result + code.slice(done);
}

const isText = (node: Node) => node.type === "StringLiteral" || (node.type === "Literal" && typeof node.value === "string");

export interface ObfuscateOptions {
	/** Moves texts such as "Hello" into an encoded list. */
	strings: boolean;
	/** Writes user.name as user[…], with the name in the same list. */
	properties: boolean;
	/** Also renames functions and variables of the outermost level, which other scripts can no longer call. */
	topLevel: boolean;
}

export async function obfuscate(source: string, { strings, properties, topLevel }: ObfuscateOptions, seed = Math.floor(Math.random() * 200) + 20): Promise<string> {
	const { minify } = await import("terser");
	const isModule = /^\s*(?:import\b(?!\s*\()|export\b)/m.test(source);
	const shorten = async (code: string) => {
		try {
			const { code: result } = await minify(code, { module: isModule, toplevel: topLevel || isModule, compress: { passes: 2, drop_debugger: false }, mangle: { toplevel: topLevel || isModule }, format: { comments: /^!|@license|@preserve/i } });
			return result ?? "";
		} catch (error) {
			throw new Error(readableError(error));
		}
	};
	const code = await shorten(source);
	if (!strings && !properties) return code;

	const tree = await parseCode(code);
	const table: string[] = [];
	const places = new Map<string, number>();
	const place = (text: string) => {
		if (!places.has(text)) {
			places.set(text, table.length);
			table.push(text);
		}
		return places.get(text) as number;
	};
	const free = (start: string) => {
		let name = start;
		while (code.includes(name)) name += "$";
		return name;
	};
	const [list, read] = [free("_0xa"), free("_0xb")];
	const call = (text: string) => `${read}(0x${(place(text) + seed).toString(16)})`;
	const edits: Edit[] = [];
	walk(tree, (node, parent, field) => {
		if (strings && isText(node) && parent) {
			const fixed = /^(?:Import|Export)/.test(parent.type) || (parent.type === "Directive" || parent.type === "DirectiveLiteral") || (field === "key" && !parent.computed) || (node.value as string) === "";
			if (!fixed) edits.push({ start: node.start, end: node.end, text: `${/[\w$]/.test(code[node.start - 1] ?? "") ? " " : ""}${call(node.value as string)}` });
		}
		if (properties && (node.type === "MemberExpression" || node.type === "OptionalMemberExpression") && !node.computed) {
			const name = node.property as Node;
			if (name.type !== "Identifier") return;
			const object = node.object as Node;
			edits.push({ start: object.end + (code.slice(object.end, name.start).match(/^\)*/)?.[0].length ?? 0), end: name.end, text: `${node.optional ? "?." : ""}[${call(name.name as string)}]` });
		}
	});
	if (!table.length) return code;
	const encoded = table.map((text) => `"${Array.from({ length: text.length }, (_, i) => (text.charCodeAt(i) ^ ((seed + i * 7) & 255)).toString(16).padStart(4, "0")).join("")}"`);
	const helper = `var ${list}=[${encoded.join(",")}];function ${read}(n){for(var t=${list}[n-${seed}],r="",o=0;o<t.length;o+=4)r+=String.fromCharCode(parseInt(t.substr(o,4),16)^${seed}+o/4*7&255);return r}`;
	// "use strict" and #! only work at the very start of a script.
	const body = tree.type === "File" ? (tree.program as Node) : tree;
	const directives = (body.directives as Node[] | undefined) ?? [];
	const interpreter = body.interpreter as Node | null | undefined;
	const at = directives[directives.length - 1]?.end ?? interpreter?.end ?? 0;
	const lead = at ? `${interpreter && !directives.length ? "\n" : code[at - 1] === ";" ? "" : ";"}` : "";
	edits.push({ start: at, end: at, text: `${lead}${helper};` });
	return apply(code, edits);
}

const RADIX = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Undoes eval(function(p,a,c,k,e,d){…}) by reading its word list. Null when the code is not packed this way. */
export function unpack(code: string): string | null {
	const match = /eval\s*\(\s*function\s*\(\s*p\s*,\s*a\s*,\s*c\s*,\s*k\s*,\s*e\s*,\s*(?:d|r)\s*\)[\s\S]*?\}\s*\(\s*('(?:[^'\\]|\\[\s\S])*'|"(?:[^"\\]|\\[\s\S])*")\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*('(?:[^'\\]|\\[\s\S])*'|"(?:[^"\\]|\\[\s\S])*")\s*\.split\(\s*(['"])\|\5\s*\)[\s\S]*?\)\s*\)\s*;?/.exec(code);
	if (!match) return null;
	const text = readString(match[1]);
	const base = Number(match[2]);
	const words = readString(match[4]).split("|");
	const number = (word: string) => {
		let value = 0;
		for (const digit of word) {
			const at = RADIX.indexOf(digit);
			if (at < 0 || at >= base) return -1;
			value = value * base + at;
		}
		return value;
	};
	const plain = text.replace(/\b\w+\b/g, (word) => words[number(word)] || word);
	return code.slice(0, match.index) + plain + code.slice(match.index + match[0].length);
}

function readString(literal: string): string {
	return literal.slice(1, -1).replace(/\\(?:x([0-9a-f]{2})|u\{([0-9a-f]+)\}|u([0-9a-f]{4})|(\r\n|[\s\S]))/gi, (_, byte?: string, point?: string, unit?: string, sign?: string) => {
		const code = byte ?? point ?? unit;
		if (code) return String.fromCodePoint(Number.parseInt(code, 16));
		if (/^[\r\n]/.test(sign ?? "")) return "";
		return ({ n: "\n", r: "\r", t: "\t", b: "\b", f: "\f", v: "\v", "0": "\0" })[sign ?? ""] ?? sign ?? "";
	});
}

/** Puts the entries of a fixed list where the code reads them: list[3] becomes "log". Lists that change are left alone. */
async function inlineLists(code: string): Promise<{ code: string; count: number }> {
	const tree = await parseCode(code);
	const lists = new Map<string, string[] | null>();
	walk(tree, (node) => {
		const id = node.id as Node | undefined;
		if (node.type !== "VariableDeclarator" || id?.type !== "Identifier") return;
		const name = id.name as string;
		const init = node.init as Node | null;
		const items = init?.type === "ArrayExpression" ? (init.elements as (Node | null)[]) : null;
		const plain = items?.length && items.every((item) => item && (isText(item) || item.type === "NumericLiteral"));
		lists.set(name, plain && !lists.has(name) ? items.map((item) => code.slice(item?.start, item?.end)) : null);
	});
	const uses = new Map<string, Edit[]>();
	walk(tree, (node, parent, field) => {
		if (node.type !== "Identifier" || !lists.get(node.name as string)) return;
		const name = node.name as string;
		if (parent?.type === "VariableDeclarator" && field === "id") return;
		if (parent && (field === "property" || field === "key") && !parent.computed) return;
		const index = parent?.type === "MemberExpression" && field === "object" && parent.computed ? (parent.property as Node) : null;
		const text = index?.type === "NumericLiteral" ? lists.get(name)?.[index.value as number] : undefined;
		// Anything but a plain read, such as list.push(…), means that the list can change.
		if (text === undefined || !parent) lists.set(name, null);
		else uses.set(name, [...(uses.get(name) ?? []), { start: parent.start, end: parent.end, text }]);
	});
	walk(tree, (node) => {
		const target = (node.type === "AssignmentExpression" ? node.left : node.type === "UpdateExpression" || (node.type === "UnaryExpression" && node.operator === "delete") ? node.argument : null) as Node | null;
		if (target?.type === "MemberExpression" && (target.object as Node).type === "Identifier") lists.set((target.object as Node).name as string, null);
	});
	const edits = [...uses].flatMap(([name, list]) => (lists.get(name) ? list : []));
	return { code: apply(code, edits), count: edits.length };
}

export interface ReadableResult {
	code: string;
	notes: string[];
}

export async function makeReadable(source: string, { simplify, indent }: { simplify: boolean; indent: number }): Promise<ReadableResult> {
	const notes: string[] = [];
	let code = source;
	for (let layer = 1; layer <= 5; layer++) {
		const next = unpack(code);
		if (next === null) break;
		code = next;
		notes[0] = `${layer === 1 ? "One packed layer (eval(function(p,a,c,k,e,d)…))" : `${layer} packed layers`} opened without running the code.`;
	}
	if (simplify) {
		const inlined = await inlineLists(code);
		code = inlined.code;
		if (inlined.count) notes.push(`${inlined.count.toLocaleString("en-US")} ${inlined.count === 1 ? "entry" : "entries"} of a word list put back in place.`);
		const { minify } = await import("terser");
		try {
			const { code: folded } = await minify(code, {
				toplevel: true,
				compress: {
					defaults: false, evaluate: true, reduce_vars: true, reduce_funcs: false, properties: true, conditionals: true, dead_code: true, unused: false, side_effects: false, passes: 3, toplevel: true, unsafe: false,
				},
				mangle: false,
				format: { comments: "all", beautify: true },
			});
			if (folded) code = folded;
		} catch (error) {
			throw new Error(readableError(error));
		}
	}
	const tree = await parseCode(code);
	const edits: Edit[] = [];
	const counts = { texts: 0, names: 0, numbers: 0 };
	walk(tree, (node, parent, field) => {
		if (isText(node) || node.type === "DirectiveLiteral") {
			const raw = code.slice(node.start, node.end);
			if (parent && (parent.type === "MemberExpression" || parent.type === "OptionalMemberExpression") && field === "property" && IDENTIFIER.test(node.value as string)) return;
			if (/\\(?:x|u)/.test(raw)) {
				edits.push({ start: node.start, end: node.end, text: JSON.stringify(node.value).replace(/[\u0080-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2064\ufeff]|[\ud800-\udfff](?![\udc00-\udfff])(?<![\ud800-\udbff][\udc00-\udfff])/g, (sign) => `\\u${sign.charCodeAt(0).toString(16).padStart(4, "0")}`) });
				counts.texts++;
			}
			return;
		}
		if (node.type === "NumericLiteral" && /^0x/i.test(code.slice(node.start, node.end))) {
			edits.push({ start: node.start, end: node.end, text: String(node.value) });
			counts.numbers++;
			return;
		}
		if ((node.type === "MemberExpression" || node.type === "OptionalMemberExpression") && node.computed) {
			const property = node.property as Node;
			if (!isText(property) || !IDENTIFIER.test(property.value as string)) return;
			const open = code.lastIndexOf("[", property.start);
			const close = code.indexOf("]", property.end);
			// 1["toFixed"] needs its brackets.
			if ((node.object as Node).type === "NumericLiteral" || /\S/.test(code.slice(open + 1, property.start)) || /\S/.test(code.slice(property.end, close))) return;
			edits.push({ start: open, end: close + 1, text: `${node.optional ? "" : "."}${property.value as string}` });
			counts.names++;
			return;
		}
		if (node.type === "UnaryExpression") {
			const argument = node.argument as Node;
			const raw = code.slice(node.start, node.end).replace(/\s+/g, " ");
			const text = ({ "!0": "true", "!1": "false", "void 0": "undefined" })[raw];
			if (text && argument.type === "NumericLiteral") edits.push({ start: node.start, end: node.end, text });
		}
	});
	code = apply(code, edits);
	if (counts.texts) notes.push(`${counts.texts.toLocaleString("en-US")} ${counts.texts === 1 ? "text" : "texts"} with \\x or \\u codes written in plain letters.`);
	if (counts.names) notes.push(`${counts.names.toLocaleString("en-US")} ${counts.names === 1 ? "name" : "names"} changed from ["name"] to .name.`);
	if (counts.numbers) notes.push(`${counts.numbers.toLocaleString("en-US")} hexadecimal ${counts.numbers === 1 ? "number" : "numbers"} changed to decimal.`);

	const [{ format }, babel, estree] = await Promise.all([import("prettier/standalone"), import("prettier/plugins/babel"), import("prettier/plugins/estree")]);
	// biome-ignore lint/suspicious/noExplicitAny: Prettier's plugin types do not match its own modules
	const plugins = [babel, estree] as any[];
	if (/\b_0x[0-9a-f]+\(/i.test(code)) notes.push("Calls such as _0x1a2b(…) are left: this code decodes its texts with its own function, and only running it would show them.");
	try {
		return { code: await format(code, { parser: "babel", plugins, tabWidth: indent, printWidth: 100 }), notes };
	} catch (error) {
		throw new Error(readableError(error));
	}
}
