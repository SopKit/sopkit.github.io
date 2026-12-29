/**
 * JSONPath evaluator following RFC 9535 (JSONPath: Query Expressions for JSON).
 *
 * `lenient` additionally accepts "-" and "$" inside shorthand names
 * ($.first-name, $.$ref), which many older implementations allow.
 */

export type PathStep = string | number;
export interface JsonPathNode {
	value: unknown;
	path: PathStep[];
}
export interface JsonPathResult {
	nodes: JsonPathNode[];
	notes: string[];
	truncated: boolean;
}

type Selector =
	| { kind: "name"; name: string }
	| { kind: "index"; index: number }
	| { kind: "wildcard" }
	| { kind: "slice"; start?: number; end?: number; step: number }
	| { kind: "filter"; expr: Logical };
interface Segment {
	descendant: boolean;
	selectors: Selector[];
}
interface Query {
	root: "$" | "@";
	segments: Segment[];
	singular: boolean;
}
type FunctionName = "length" | "count" | "match" | "search" | "value";
interface FunctionCall {
	name: FunctionName;
	args: Argument[];
}
type Argument = { kind: "literal"; value: unknown } | { kind: "query"; query: Query } | { kind: "call"; call: FunctionCall };
type Logical =
	| { kind: "or" | "and"; items: Logical[] }
	| { kind: "not"; item: Logical }
	| { kind: "exists"; query: Query }
	| { kind: "test"; call: FunctionCall }
	| { kind: "compare"; op: string; left: Argument; right: Argument };

const MAX_INT = Number.MAX_SAFE_INTEGER;
const NOTHING = Symbol("nothing");
/** Selecting more than this many nodes stops the query, so a page cannot lock up. */
export const NODE_LIMIT = 200_000;

export class JsonPathError extends Error {
	constructor(
		message: string,
		readonly position: number,
	) {
		super(`${message} (character ${position + 1})`);
		this.name = "JsonPathError";
	}
}

const isObject = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null && !Array.isArray(value);
const own = (value: Record<string, unknown>, key: string) => Object.prototype.hasOwnProperty.call(value, key);

class Parser {
	private pos = 0;
	readonly notes = new Set<string>();

	constructor(
		private readonly source: string,
		private readonly lenient: boolean,
	) {}

	parse(): Query {
		if (this.source[0] !== "$") throw new JsonPathError("A JSONPath query starts with $", 0);
		this.pos = 1;
		const query = this.segments("$");
		if (this.pos < this.source.length) this.unexpected();
		return query;
	}

	private unexpected(): never {
		const char = this.source[this.pos];
		if (char === undefined) throw new JsonPathError("The query ends too early", this.pos);
		if (this.source.startsWith("=~", this.pos)) {
			throw new JsonPathError("The =~ operator is not part of JSONPath; use match(@.name, 'pattern') or search(...)", this.pos);
		}
		throw new JsonPathError(`Unexpected ${JSON.stringify(char)}`, this.pos);
	}

	private space() {
		while (/[ \t\n\r]/.test(this.source[this.pos] ?? "")) this.pos++;
	}

	private eat(token: string): boolean {
		if (!this.source.startsWith(token, this.pos)) return false;
		this.pos += token.length;
		return true;
	}

	private expect(token: string) {
		if (!this.eat(token)) this.unexpected();
	}

	private segments(root: "$" | "@"): Query {
		const segments: Segment[] = [];
		for (;;) {
			const before = this.pos;
			this.space();
			if (this.eat("..")) {
				if (this.source[this.pos] === "[") segments.push({ descendant: true, selectors: this.bracketed() });
				else segments.push({ descendant: true, selectors: [this.shorthand()] });
			} else if (this.eat(".")) {
				segments.push({ descendant: false, selectors: [this.shorthand()] });
			} else if (this.source[this.pos] === "[") {
				segments.push({ descendant: false, selectors: this.bracketed() });
			} else {
				this.pos = before;
				break;
			}
		}
		const singular = segments.every(
			({ descendant, selectors }) =>
				!descendant && selectors.length === 1 && (selectors[0].kind === "name" || selectors[0].kind === "index"),
		);
		return { root, segments, singular };
	}

	private shorthand(): Selector {
		if (this.eat("*")) return { kind: "wildcard" };
		const strict = /[A-Za-z_\u0080-\ud7ff\ue000-\uffff\u{10000}-\u{10ffff}][\w\u0080-\ud7ff\ue000-\uffff\u{10000}-\u{10ffff}]*/uy;
		const loose = /[A-Za-z_$\u0080-\ud7ff\ue000-\uffff\u{10000}-\u{10ffff}][\w$\u0080-\ud7ff\ue000-\uffff\u{10000}-\u{10ffff}-]*/uy;
		const pattern = this.lenient ? loose : strict;
		pattern.lastIndex = this.pos;
		const name = pattern.exec(this.source)?.[0];
		if (!name) {
			if (/[0-9]/.test(this.source[this.pos] ?? "")) {
				throw new JsonPathError("A name after a dot cannot start with a digit; write [0] for an array item or ['0'] for a key", this.pos);
			}
			if (this.source[this.pos] === undefined) throw new JsonPathError("Add a property name after the dot", this.pos);
			this.unexpected();
		}
		if (/[$-]/.test(name)) {
			this.notes.add(`".${name}" works here, but strict RFC 9535 parsers need ['${name}'].`);
		}
		this.pos += name.length;
		return { kind: "name", name };
	}

	private bracketed(): Selector[] {
		this.expect("[");
		const selectors: Selector[] = [];
		do {
			this.space();
			selectors.push(this.selector());
			this.space();
		} while (this.eat(","));
		if (this.source[this.pos] === undefined) throw new JsonPathError("Close the bracket with ]", this.pos);
		this.expect("]");
		return selectors;
	}

	private selector(): Selector {
		const char = this.source[this.pos];
		if (char === "*") {
			this.pos++;
			return { kind: "wildcard" };
		}
		if (char === "'" || char === '"') return { kind: "name", name: this.string() };
		if (char === "?") {
			this.pos++;
			this.space();
			return { kind: "filter", expr: this.or() };
		}
		if (char === "(") throw new JsonPathError("Script expressions such as [(@.length-1)] are not supported; use [-1] for the last item", this.pos);
		if (char === "]") throw new JsonPathError("The brackets are empty; use [*] for every item", this.pos);
		const start = this.optionalInt();
		const mark = this.pos;
		this.space();
		if (this.eat(":")) {
			this.space();
			const end = this.optionalInt();
			let step: number | undefined;
			const afterEnd = this.pos;
			this.space();
			if (this.eat(":")) {
				const afterColon = this.pos;
				this.space();
				step = this.optionalInt();
				if (step === undefined) this.pos = afterColon;
			} else this.pos = afterEnd;
			return { kind: "slice", start, end, step: step ?? 1 };
		}
		this.pos = mark;
		if (start === undefined) {
			if (/[A-Za-z_]/.test(char ?? "")) throw new JsonPathError("Put property names in quotes inside brackets, for example ['name']", this.pos);
			this.unexpected();
		}
		return { kind: "index", index: start };
	}

	private optionalInt(): number | undefined {
		const match = /-?\d+/y;
		match.lastIndex = this.pos;
		const text = match.exec(this.source)?.[0];
		if (!text) return undefined;
		if (!/^(?:0|-?[1-9]\d*)$/.test(text) || Math.abs(Number(text)) > MAX_INT) {
			throw new JsonPathError(`${text} is not a valid array index`, this.pos);
		}
		this.pos += text.length;
		return Number(text);
	}

	private string(): string {
		const quote = this.source[this.pos];
		const begin = this.pos++;
		let result = "";
		for (;;) {
			const char = this.source[this.pos];
			if (char === undefined) throw new JsonPathError("Close the quoted text", begin);
			this.pos++;
			if (char === quote) break;
			if (char < " ") throw new JsonPathError("Control characters must be escaped in quoted text", this.pos - 1);
			if (char !== "\\") {
				result += char;
				continue;
			}
			const escape = this.source[this.pos++];
			const simple = ({ b: "\b", f: "\f", n: "\n", r: "\r", t: "\t", "/": "/", "\\": "\\", [quote]: quote } as Record<string, string>)[escape];
			if (simple !== undefined) result += simple;
			else if (escape === "u") {
				const unit = this.hex4();
				if (unit >= 0xdc00 && unit <= 0xdfff) throw new JsonPathError("A low surrogate needs a high surrogate before it", this.pos - 4);
				if (unit >= 0xd800 && unit <= 0xdbff) {
					if (!this.eat("\\u")) throw new JsonPathError("A high surrogate needs a low surrogate after it", this.pos);
					const low = this.hex4();
					if (low < 0xdc00 || low > 0xdfff) throw new JsonPathError("A high surrogate needs a low surrogate after it", this.pos - 4);
					result += String.fromCharCode(unit, low);
				} else result += String.fromCharCode(unit);
			} else throw new JsonPathError("Unknown escape in quoted text", this.pos - 1);
		}
		return result;
	}

	private hex4(): number {
		const text = this.source.slice(this.pos, this.pos + 4);
		if (!/^[0-9a-f]{4}$/i.test(text)) throw new JsonPathError("\\u needs four hexadecimal digits", this.pos);
		this.pos += 4;
		return Number.parseInt(text, 16);
	}

	private or(): Logical {
		const items = [this.and()];
		for (;;) {
			const mark = this.pos;
			this.space();
			if (!this.eat("||")) {
				this.pos = mark;
				break;
			}
			this.space();
			items.push(this.and());
		}
		return items.length === 1 ? items[0] : { kind: "or", items };
	}

	private and(): Logical {
		const items = [this.basic()];
		for (;;) {
			const mark = this.pos;
			this.space();
			if (!this.eat("&&")) {
				this.pos = mark;
				break;
			}
			this.space();
			items.push(this.basic());
		}
		return items.length === 1 ? items[0] : { kind: "and", items };
	}

	private basic(): Logical {
		if (this.eat("!")) {
			this.space();
			const inner = this.source[this.pos] === "(" ? this.paren() : this.test();
			return { kind: "not", item: inner };
		}
		if (this.source[this.pos] === "(") return this.paren();
		const begin = this.pos;
		const left = this.operand();
		const mark = this.pos;
		this.space();
		const op = ["==", "!=", "<=", ">=", "<", ">"].find((token) => this.eat(token));
		if (!op) {
			if (this.source[this.pos] === "=") {
				if (this.source[this.pos + 1] === "~") this.unexpected();
				throw new JsonPathError("Use == to compare values", this.pos);
			}
			this.pos = mark;
			return this.asTest(left, begin);
		}
		this.space();
		const rightAt = this.pos;
		const right = this.operand();
		this.comparable(left, begin);
		this.comparable(right, rightAt);
		return { kind: "compare", op, left, right };
	}

	private paren(): Logical {
		this.expect("(");
		this.space();
		const inner = this.or();
		this.space();
		this.expect(")");
		return inner;
	}

	private test(): Logical {
		const begin = this.pos;
		return this.asTest(this.operand(), begin);
	}

	private asTest(operand: Argument, at: number): Logical {
		if (operand.kind === "query") return { kind: "exists", query: operand.query };
		if (operand.kind === "literal") throw new JsonPathError("Compare this value with something, for example @.price < 10", at);
		if (operand.call.name !== "match" && operand.call.name !== "search") {
			throw new JsonPathError(`Compare the result of ${operand.call.name}() with a value`, at);
		}
		return { kind: "test", call: operand.call };
	}

	private comparable(operand: Argument, at: number) {
		if (operand.kind === "query" && !operand.query.singular) {
			throw new JsonPathError("A comparison needs a path to a single value; wildcards, slices and .. can match several", at);
		}
		if (operand.kind === "call" && (operand.call.name === "match" || operand.call.name === "search")) {
			throw new JsonPathError(`${operand.call.name}() is already true or false; do not compare it`, at);
		}
	}

	private operand(): Argument {
		const char = this.source[this.pos];
		if (char === "$" || char === "@") {
			this.pos++;
			return { kind: "query", query: this.segments(char) };
		}
		if (char === "'" || char === '"') return { kind: "literal", value: this.string() };
		const number = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
		number.lastIndex = this.pos;
		const numeric = number.exec(this.source)?.[0];
		if (numeric) {
			this.pos += numeric.length;
			// Long whole numbers stay exact, to match parseJson below.
			const exact = /^-?\d+$/.test(numeric) && !Number.isSafeInteger(Number(numeric));
			return { kind: "literal", value: exact ? BigInt(numeric) : Number(numeric) };
		}
		const word = /[a-z][a-z0-9_]*/y;
		word.lastIndex = this.pos;
		const name = word.exec(this.source)?.[0];
		if (!name) this.unexpected();
		const at = this.pos;
		this.pos += name.length;
		if (this.source[this.pos] === "(") return { kind: "call", call: this.call(name, at) };
		if (name === "true" || name === "false" || name === "null") {
			return { kind: "literal", value: name === "null" ? null : name === "true" };
		}
		throw new JsonPathError(`Put text in quotes, for example '${name}'`, at);
	}

	private call(name: string, at: number): FunctionCall {
		const arity: Record<string, number> = { length: 1, count: 1, value: 1, match: 2, search: 2 };
		if (!own(arity, name)) {
			throw new JsonPathError(`Unknown function ${name}(); available: length, count, match, search, value`, at);
		}
		this.expect("(");
		this.space();
		const args: Argument[] = [];
		if (this.source[this.pos] !== ")") {
			do {
				this.space();
				args.push(this.operand());
				this.space();
			} while (this.eat(","));
		}
		this.space();
		this.expect(")");
		if (args.length !== arity[name]) throw new JsonPathError(`${name}() takes ${arity[name]} argument${arity[name] > 1 ? "s" : ""}`, at);
		for (const arg of args) {
			if (name === "count" || name === "value") {
				if (arg.kind !== "query") throw new JsonPathError(`${name}() needs a path such as @.items[*]`, at);
			} else this.comparable(arg, at);
		}
		const pattern = name === "match" || name === "search" ? args[1] : undefined;
		if (pattern?.kind === "literal" && typeof pattern.value === "string" && /^\^|\$$/.test(pattern.value)) {
			this.notes.add("In RFC 9535 patterns ^ and $ are ordinary characters. match() already tests the whole text; search() looks anywhere in it.");
		}
		return { name: name as FunctionName, args };
	}
}

function deepEqual(a: unknown, b: unknown): boolean {
	if (typeof a === "bigint" || typeof b === "bigint") {
		const numeric = (value: unknown) => typeof value === "bigint" || typeof value === "number";
		// Loose equality compares a BigInt and a number by mathematical value.
		return numeric(a) && numeric(b) && a == b;
	}
	if (a === b) return true;
	if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((item, i) => deepEqual(item, b[i]));
	if (isObject(a) && isObject(b)) {
		const keys = Object.keys(a);
		return keys.length === Object.keys(b).length && keys.every((key) => own(b, key) && deepEqual(a[key], b[key]));
	}
	return false;
}

/** String order by Unicode code point, as RFC 9535 requires (not by UTF-16 unit). */
function stringLess(a: string, b: string): boolean {
	const left = Array.from(a);
	const right = Array.from(b);
	for (let i = 0; i < Math.min(left.length, right.length); i++) {
		const x = left[i].codePointAt(0) as number;
		const y = right[i].codePointAt(0) as number;
		if (x !== y) return x < y;
	}
	return left.length < right.length;
}

function less(a: unknown, b: unknown): boolean {
	const numeric = (value: unknown): value is number | bigint => typeof value === "number" || typeof value === "bigint";
	if (numeric(a) && numeric(b)) return a < b;
	if (typeof a === "string" && typeof b === "string") return stringLess(a, b);
	return false;
}

/**
 * I-Regexp (RFC 9485) to a JavaScript pattern: "." must not match line ends,
 * and "^" and "$" are ordinary characters, not anchors.
 */
function toRegExp(pattern: string, whole: boolean): RegExp | null {
	let out = "";
	let inClass = false;
	for (let i = 0; i < pattern.length; i++) {
		const char = pattern[i];
		if (char === "\\") {
			out += char + (pattern[++i] ?? "");
			continue;
		}
		if (char === "[") inClass = true;
		else if (char === "]") inClass = false;
		if (inClass) out += char;
		else if (char === ".") out += "[^\\n\\r]";
		else if (char === "^" || char === "$") out += `\\${char}`;
		else out += char;
	}
	try {
		return new RegExp(whole ? `^(?:${out})$` : out, "u");
	} catch {
		return null;
	}
}

function sliceIndexes(length: number, { start, end, step }: { start?: number; end?: number; step: number }): number[] {
	if (step === 0) return [];
	const normalize = (i: number) => (i >= 0 ? i : length + i);
	const clamp = (i: number, low: number, high: number) => Math.min(Math.max(i, low), high);
	const indexes: number[] = [];
	if (step > 0) {
		const upper = clamp(normalize(end ?? length), 0, length);
		for (let i = clamp(normalize(start ?? 0), 0, length); i < upper; i += step) indexes.push(i);
	} else {
		const lower = end === undefined ? -1 : clamp(normalize(end), -1, length - 1);
		for (let i = clamp(normalize(start ?? length - 1), -1, length - 1); i > lower; i += step) indexes.push(i);
	}
	return indexes;
}

class Evaluator {
	truncated = false;
	private budget = NODE_LIMIT;

	constructor(private readonly root: unknown) {}

	run(query: Query, current: unknown): JsonPathNode[] {
		let nodes: JsonPathNode[] = [{ value: query.root === "$" ? this.root : current, path: [] }];
		for (const segment of query.segments) {
			const next: JsonPathNode[] = [];
			for (const node of nodes) {
				if (segment.descendant) {
					for (const visited of this.descend(node)) this.select(visited, segment.selectors, next);
				} else this.select(node, segment.selectors, next);
				if (this.truncated) break;
			}
			nodes = next;
			if (!nodes.length) break;
		}
		return nodes;
	}

	private *descend(start: JsonPathNode): Generator<JsonPathNode> {
		const stack = [start];
		while (stack.length) {
			const node = stack.pop() as JsonPathNode;
			yield node;
			const children = this.children(node);
			for (let i = children.length - 1; i >= 0; i--) {
				if (typeof children[i].value === "object" && children[i].value !== null) stack.push(children[i]);
			}
		}
	}

	private children(node: JsonPathNode): JsonPathNode[] {
		if (Array.isArray(node.value)) return node.value.map((value, i) => ({ value, path: [...node.path, i] }));
		if (isObject(node.value)) {
			const record = node.value;
			return Object.keys(record).map((key) => ({ value: record[key], path: [...node.path, key] }));
		}
		return [];
	}

	private select(node: JsonPathNode, selectors: Selector[], out: JsonPathNode[]) {
		const add = (value: unknown, step: PathStep) => {
			if (this.budget-- <= 0) {
				this.truncated = true;
				return;
			}
			out.push({ value, path: [...node.path, step] });
		};
		const { value } = node;
		for (const selector of selectors) {
			if (this.truncated) return;
			switch (selector.kind) {
				case "name":
					if (isObject(value) && own(value, selector.name)) add(value[selector.name], selector.name);
					break;
				case "index":
					if (Array.isArray(value)) {
						const i = selector.index < 0 ? value.length + selector.index : selector.index;
						if (i >= 0 && i < value.length) add(value[i], i);
					}
					break;
				case "wildcard":
					for (const child of this.children(node)) add(child.value, child.path[child.path.length - 1]);
					break;
				case "slice":
					if (Array.isArray(value)) for (const i of sliceIndexes(value.length, selector)) add(value[i], i);
					break;
				case "filter":
					for (const child of this.children(node)) {
						if (this.logical(selector.expr, child.value)) add(child.value, child.path[child.path.length - 1]);
					}
					break;
			}
		}
	}

	private logical(expr: Logical, current: unknown): boolean {
		switch (expr.kind) {
			case "or":
				return expr.items.some((item) => this.logical(item, current));
			case "and":
				return expr.items.every((item) => this.logical(item, current));
			case "not":
				return !this.logical(expr.item, current);
			case "exists":
				return this.run(expr.query, current).length > 0;
			case "test":
				return this.call(expr.call, current) === true;
			case "compare": {
				const left = this.argument(expr.left, current);
				const right = this.argument(expr.right, current);
				const equal = left === NOTHING || right === NOTHING ? left === right : deepEqual(left, right);
				if (expr.op === "==") return equal;
				if (expr.op === "!=") return !equal;
				if (expr.op === "<") return less(left, right);
				if (expr.op === ">") return less(right, left);
				if (expr.op === "<=") return equal || less(left, right);
				return equal || less(right, left);
			}
		}
	}

	private argument(arg: Argument, current: unknown): unknown {
		if (arg.kind === "literal") return arg.value;
		if (arg.kind === "call") return this.call(arg.call, current);
		const nodes = this.run(arg.query, current);
		return nodes.length ? nodes[0].value : NOTHING;
	}

	private call({ name, args }: FunctionCall, current: unknown): unknown {
		if (name === "count" || name === "value") {
			const nodes = this.run((args[0] as { query: Query }).query, current);
			if (name === "count") return nodes.length;
			return nodes.length === 1 ? nodes[0].value : NOTHING;
		}
		const first = this.argument(args[0], current);
		if (name === "length") {
			if (typeof first === "string") return Array.from(first).length;
			if (Array.isArray(first)) return first.length;
			return isObject(first) ? Object.keys(first).length : NOTHING;
		}
		const pattern = this.argument(args[1], current);
		if (typeof first !== "string" || typeof pattern !== "string") return false;
		return toRegExp(pattern, name === "match")?.test(first) ?? false;
	}
}

export function queryJsonPath(data: unknown, expression: string, { lenient = false } = {}): JsonPathResult {
	const parser = new Parser(expression, lenient);
	const query = parser.parse();
	const evaluator = new Evaluator(data);
	const nodes = evaluator.run(query, data);
	return { nodes, notes: [...parser.notes], truncated: evaluator.truncated };
}

export type PathStyle = "dot" | "normalized" | "pointer";

const DOT_NAME = /^[A-Za-z_\u0080-\ud7ff\ue000-\uffff\u{10000}-\u{10ffff}][\w\u0080-\ud7ff\ue000-\uffff\u{10000}-\u{10ffff}]*$/u;
const SHORT_ESCAPES: Record<string, string> = { "\b": "\\b", "\t": "\\t", "\n": "\\n", "\f": "\\f", "\r": "\\r", "'": "\\'", "\\": "\\\\" };

/** Escaping rules of RFC 9535 section 2.7 (normalized paths). */
function quoteName(name: string): string {
	return `'${name.replace(/[\u0000-\u001f'\\]/g, (char) => SHORT_ESCAPES[char] ?? `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`)}'`;
}

export function formatPath(path: PathStep[], style: PathStyle = "dot", collapseIndexes = false): string {
	if (style === "pointer") {
		return path
			.map((step) => (typeof step === "number" && collapseIndexes ? "/*" : `/${String(step).replace(/~/g, "~0").replace(/\//g, "~1")}`))
			.join("");
	}
	const steps = path.map((step) => {
		if (typeof step === "number") return collapseIndexes ? "[*]" : `[${step}]`;
		return style === "dot" && DOT_NAME.test(step) ? `.${step}` : `[${quoteName(step)}]`;
	});
	return `$${steps.join("")}`;
}

export function jsonType(value: unknown): string {
	if (value === null) return "null";
	if (Array.isArray(value)) return "array";
	return typeof value === "bigint" ? "number" : typeof value;
}

export interface PathRow {
	path: string;
	type: string;
	value: unknown;
	/** How many places share this path (above 1 only when indexes are collapsed). */
	count: number;
}

export interface ListPathsOptions {
	style?: PathStyle;
	leavesOnly?: boolean;
	collapseIndexes?: boolean;
	limit?: number;
}

export function listPaths(
	data: unknown,
	{ style = "dot", leavesOnly = false, collapseIndexes = false, limit = NODE_LIMIT }: ListPathsOptions = {},
): { rows: PathRow[]; truncated: boolean } {
	const rows = new Map<string, { row: PathRow; types: Set<string> }>();
	const stack: JsonPathNode[] = [{ value: data, path: [] }];
	let visited = 0;
	while (stack.length && visited < limit) {
		visited++;
		const node = stack.pop() as JsonPathNode;
		const { value } = node;
		const entries: [PathStep, unknown][] = Array.isArray(value)
			? value.map((item, i) => [i, item])
			: isObject(value)
				? Object.entries(value)
				: [];
		// An empty object or array has nothing below it, so it counts as a leaf.
		if (!leavesOnly || !entries.length) {
			const path = formatPath(node.path, style, collapseIndexes);
			const type = jsonType(value);
			const known = rows.get(path);
			if (known) {
				known.row.count++;
				known.types.add(type);
				known.row.type = [...known.types].join(" or ");
			} else rows.set(path, { row: { path, type, value, count: 1 }, types: new Set([type]) });
		}
		for (let i = entries.length - 1; i >= 0; i--) stack.push({ value: entries[i][1], path: [...node.path, entries[i][0]] });
	}
	return { rows: [...rows.values()].map(({ row }) => row), truncated: stack.length > 0 };
}

/**
 * JSON.parse that keeps whole numbers beyond 2^53 exact (as BigInt) where the
 * browser exposes the source text, so long IDs are not rounded.
 */
export function parseJson(text: string): { data: unknown; roundedIntegers: boolean } {
	const source = text.replace(/^\ufeff/, "");
	if (!/\d{16}/.test(source)) return { data: JSON.parse(source), roundedIntegers: false };
	let roundedIntegers = false;
	const reviver = (_key: string, value: unknown, context?: { source?: string }) => {
		if (typeof value !== "number" || !Number.isInteger(value) || Number.isSafeInteger(value)) return value;
		if (context?.source === undefined) {
			roundedIntegers = true;
			return value;
		}
		return /^-?\d+$/.test(context.source) ? BigInt(context.source) : value;
	};
	const data: unknown = JSON.parse(source, reviver as (key: string, value: unknown) => unknown);
	return { data, roundedIntegers };
}

/** JSON.stringify with BigInt written as a plain number. */
export function stringifyJson(value: unknown, indent?: number): string {
	const digits: string[] = [];
	const text = JSON.stringify(
		value,
		(_key, item) => {
			if (typeof item !== "bigint") return item;
			digits.push(item.toString());
			return `\u0001big${digits.length - 1}\u0001`;
		},
		indent,
	);
	return digits.length ? text.replace(/"\\u0001big(\d+)\\u0001"/g, (_match, i) => digits[Number(i)]) : text;
}
