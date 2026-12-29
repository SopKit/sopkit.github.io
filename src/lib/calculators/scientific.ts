/**
 * Expression evaluator for the scientific calculator. A small recursive
 * descent parser, so log means base 10, angles follow the Deg/Rad switch and
 * errors can say what is wrong in plain words.
 */

export type AngleUnit = "deg" | "rad";

export interface EvaluateOptions {
	angle?: AngleUnit;
	/** Value of Ans, the previous answer. */
	ans?: number;
}

export class ExpressionError extends Error {}
const fail = (message: string): never => {
	throw new ExpressionError(message);
};

type Token = { type: "number"; value: number } | { type: "name" | "op"; value: string };

const ALIASES: Record<string, string> = {
	arcsin: "asin", arccos: "acos", arctan: "atan", sqr: "sqrt", root: "sqrt", log10: "log", loge: "ln", int: "floor", choose: "ncr",
};

function tokenize(source: string): Token[] {
	const text = source
		.replace(/[×·∙⋅]/g, "*")
		.replace(/÷/g, "/")
		.replace(/[−–]/g, "-")
		.replace(/\*\*/g, "^")
		.replace(/²/g, "^2")
		.replace(/³/g, "^3")
		.replace(/π/g, " pi ")
		.replace(/√/g, " sqrt ")
		.replace(/∛/g, " cbrt ");
	const tokens: Token[] = [];
	let i = 0;
	while (i < text.length) {
		const rest = text.slice(i);
		const space = /^\s+/.exec(rest);
		if (space) {
			i += space[0].length;
			continue;
		}
		const number = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(rest);
		if (number) {
			tokens.push({ type: "number", value: Number(number[0]) });
			i += number[0].length;
			if (text[i] === ".") fail("One of the numbers has two decimal points.");
			continue;
		}
		const name = /^[a-z][a-z0-9]*/i.exec(rest);
		if (name) {
			const value = name[0].toLowerCase();
			tokens.push({ type: "name", value: ALIASES[value] ?? value });
			i += name[0].length;
			continue;
		}
		if (!"+-*/^!%(),[]".includes(text[i])) fail(`“${text[i]}” is not something this calculator understands.`);
		tokens.push({ type: "op", value: text[i] === "[" ? "(" : text[i] === "]" ? ")" : text[i] });
		i++;
	}
	return tokens;
}

const whole = (x: number, what: string) => {
	if (!Number.isInteger(x) || x < 0) fail(`${what} needs whole numbers from 0 up.`);
	return x;
};

function factorial(x: number): number {
	if (whole(x, "A factorial") > 170) fail("Factorials above 170! are too large for this display. The Factorial Calculator shows them in full.");
	let result = 1;
	for (let i = 2; i <= x; i++) result *= i;
	return result;
}

function choose(n: number, r: number): number {
	whole(n, "nCr");
	whole(r, "nCr");
	if (r > n) return 0;
	const k = Math.min(r, n - r);
	let result = 1;
	for (let i = 1; i <= k; i++) result = (result * (n - k + i)) / i;
	return result < 1e15 ? Math.round(result) : result;
}

function permutations(n: number, r: number): number {
	whole(n, "nPr");
	whole(r, "nPr");
	if (r > n) return 0;
	let result = 1;
	for (let i = 0; i < r; i++) result *= n - i;
	return result;
}

/** Rounding dust such as sin(π) = 1.2e-16 becomes a clean 0. */
const clean = (x: number) => (Math.abs(x) < 1e-15 ? 0 : x);

function sine(x: number, angle: AngleUnit): number {
	if (angle === "rad") return clean(Math.sin(x));
	const turn = ((x % 360) + 360) % 360;
	const exact: Record<number, number> = { 0: 0, 30: 0.5, 90: 1, 150: 0.5, 180: 0, 210: -0.5, 270: -1, 330: -0.5 };
	return turn in exact ? exact[turn] : Math.sin((turn * Math.PI) / 180);
}

function cosine(x: number, angle: AngleUnit): number {
	return angle === "rad" ? clean(Math.cos(x)) : sine(x + 90, "deg");
}

function tangent(x: number, angle: AngleUnit): number {
	const c = cosine(x, angle);
	if (c === 0) fail("The tangent is undefined at this angle, because the cosine there is 0.");
	if (angle === "deg" && ((x % 180) + 180) % 180 === 45) return 1;
	if (angle === "deg" && ((x % 180) + 180) % 180 === 135) return -1;
	return angle === "rad" ? clean(Math.tan(x)) : sine(x, angle) / c;
}

function inverse(fn: (x: number) => number, name: string, limited: boolean) {
	return (x: number, angle: AngleUnit) => {
		if (limited && Math.abs(x) > 1) fail(`${name} only accepts values from −1 to 1.`);
		return angle === "rad" ? fn(x) : Number(((fn(x) * 180) / Math.PI).toPrecision(15));
	};
}

const log = (x: number) => {
	if (x === 0) fail("The logarithm of 0 is undefined.");
	if (x < 0) fail("A negative number has no real logarithm.");
	return x;
};
const reciprocal = (x: number, name: string) => (x === 0 ? fail(`${name} is undefined at this angle.`) : 1 / x);

type Fn = { args: [number, number]; run: (args: number[], angle: AngleUnit) => number };
const one = (run: (x: number, angle: AngleUnit) => number): Fn => ({ args: [1, 1], run: ([x], angle) => run(x, angle) });
const FUNCTIONS: Record<string, Fn> = {
	sin: one(sine),
	cos: one(cosine),
	tan: one(tangent),
	sec: one((x, a) => reciprocal(cosine(x, a), "Secant")),
	csc: one((x, a) => reciprocal(sine(x, a), "Cosecant")),
	cot: one((x, a) => (sine(x, a) === 0 ? fail("Cotangent is undefined at this angle.") : cosine(x, a) / sine(x, a))),
	asin: one(inverse(Math.asin, "asin", true)),
	acos: one(inverse(Math.acos, "acos", true)),
	atan: one(inverse(Math.atan, "atan", false)),
	sinh: one((x) => Math.sinh(x)),
	cosh: one((x) => Math.cosh(x)),
	tanh: one((x) => Math.tanh(x)),
	asinh: one((x) => Math.asinh(x)),
	acosh: one((x) => (x < 1 ? fail("acosh needs a value of 1 or more.") : Math.acosh(x))),
	atanh: one((x) => (Math.abs(x) >= 1 ? fail("atanh needs a value between −1 and 1.") : Math.atanh(x))),
	ln: one((x) => Math.log(log(x))),
	log2: one((x) => Math.log2(log(x))),
	log: {
		args: [1, 2],
		run: ([x, base]) => {
			if (base === undefined) return Math.log10(log(x));
			if (base === 1) fail("The base of a logarithm cannot be 1.");
			return Number((Math.log(log(x)) / Math.log(log(base))).toPrecision(15));
		},
	},
	exp: one((x) => Math.exp(x)),
	sqrt: one((x) => (x < 0 ? fail("The square root of a negative number is not real.") : Math.sqrt(x))),
	cbrt: one((x) => Math.cbrt(x)),
	abs: one((x) => Math.abs(x)),
	floor: one((x) => Math.floor(x)),
	ceil: one((x) => Math.ceil(x)),
	round: one((x) => Math.sign(x) * Math.round(Math.abs(x))),
	ncr: { args: [2, 2], run: ([n, r]) => choose(n, r) },
	npr: { args: [2, 2], run: ([n, r]) => permutations(n, r) },
	min: { args: [1, 50], run: (args) => Math.min(...args) },
	max: { args: [1, 50], run: (args) => Math.max(...args) },
};

class Parser {
	private position = 0;
	private depth = 0;
	constructor(
		private readonly tokens: Token[],
		private readonly options: Required<EvaluateOptions>,
	) {}

	run(): number {
		if (!this.tokens.length) fail("Type a calculation, for example 2^10 or sin(30).");
		const value = this.sum();
		const left = this.tokens[this.position];
		if (left) fail(left.value === ")" ? "There is a closing bracket without an opening one." : `The calculation cannot be read at “${left.value}”.`);
		return value;
	}

	private peek(value?: string): boolean {
		const token = this.tokens[this.position];
		return Boolean(token && token.type !== "number" && (value === undefined || token.value === value));
	}

	private take(value: string): boolean {
		if (!this.peek(value)) return false;
		this.position++;
		return true;
	}

	private sum(): number {
		let left = this.product().value;
		for (;;) {
			const sign = this.take("+") ? 1 : this.take("-") ? -1 : 0;
			if (!sign) return left;
			const right = this.product();
			// 200 + 10% means 10% of the 200, as on a pocket calculator.
			left += sign * (right.percent ? left * right.value : right.value);
		}
	}

	private product(): { value: number; percent: boolean } {
		let { value, percent } = this.unary();
		for (;;) {
			if (this.take("*")) value *= this.unary().value;
			else if (this.take("/")) {
				const divisor = this.unary().value;
				if (divisor === 0) fail("Division by 0 is undefined.");
				value /= divisor;
			} else if (this.take("mod")) {
				const divisor = this.unary().value;
				if (divisor === 0) fail("Division by 0 is undefined.");
				value -= divisor * Math.floor(value / divisor);
			} else if (this.startsValue()) {
				if (percent) fail("Use mod for a remainder, for example 17 mod 5. The % sign means percent.");
				value *= this.power().value;
			} else return { value, percent };
			percent = false;
		}
	}

	/** True when a number, name or bracket follows directly, as in 2π or 3(4+1). */
	private startsValue(): boolean {
		const token = this.tokens[this.position];
		return Boolean(token && (token.type === "number" || token.value === "(" || (token.type === "name" && token.value !== "mod")));
	}

	private unary(): { value: number; percent: boolean } {
		if (this.take("-")) {
			const inner = this.unary();
			return { value: -inner.value, percent: inner.percent };
		}
		if (this.take("+")) return this.unary();
		return this.power();
	}

	private power(): { value: number; percent: boolean } {
		const base = this.postfix();
		if (!this.take("^")) return base;
		const exponent = this.unary().value;
		if (base.value === 0 && exponent < 0) fail("0 to a negative power means dividing by 0.");
		const value = base.value ** exponent;
		if (Number.isNaN(value)) fail("A negative number to a fractional power is not real here. For cube roots use cbrt.");
		return { value, percent: false };
	}

	private postfix(): { value: number; percent: boolean } {
		let value = this.primary();
		let percent = false;
		for (;;) {
			if (this.take("!")) value = factorial(value);
			else if (this.take("%")) {
				value /= 100;
				percent = true;
			} else return { value, percent };
		}
	}

	private primary(): number {
		const token = this.tokens[this.position];
		if (!token) return fail("The calculation stops too early. A number is missing at the end.");
		this.position++;
		if (token.type === "number") return token.value;
		if (token.value === "(") return this.bracket();
		if (token.type === "name") {
			if (token.value === "pi") return Math.PI;
			if (token.value === "e") return Math.E;
			if (token.value === "ans") return this.options.ans;
			const fn = Object.prototype.hasOwnProperty.call(FUNCTIONS, token.value) ? FUNCTIONS[token.value] : undefined;
			if (!fn) return fail(`“${token.value}” is not a function or constant this calculator knows.`);
			let args: number[];
			if (this.take("(")) args = this.list();
			else if (this.startsValue()) args = [this.power().value];
			else if (this.peek("-")) args = [this.unary().value];
			else return fail(`Put a value after ${token.value}, for example ${token.value}(${fn.args[0] > 1 ? "5, 2" : "2"}).`);
			if (args.length < fn.args[0] || args.length > fn.args[1]) {
				fail(`${token.value} takes ${fn.args[0] === fn.args[1] ? fn.args[0] : `${fn.args[0]} or ${fn.args[1]}`} value${fn.args[1] === 1 ? "" : "s"} in its brackets${fn.args[1] > 1 ? ", separated by a comma" : ""}.`);
			}
			return fn.run(args, this.options.angle);
		}
		return fail(token.value === ")" ? "There is an empty or unmatched pair of brackets." : `A number is missing before “${token.value}”.`);
	}

	private bracket(): number {
		if (++this.depth > 100) fail("There are too many nested brackets.");
		const value = this.sum();
		this.close();
		this.depth--;
		return value;
	}

	private list(): number[] {
		const args = [this.sum()];
		while (this.take(",")) args.push(this.sum());
		this.close();
		return args;
	}

	/** A bracket left open at the very end is closed for the visitor. */
	private close() {
		if (this.take(")") || this.position >= this.tokens.length) return;
		fail(this.peek(",") ? "A comma only belongs between the values of a function such as nCr(5, 2). Write 1000, not 1,000." : "A closing bracket is missing.");
	}
}

export function evaluate(expression: string, options: EvaluateOptions = {}): number {
	if (expression.length > 500) fail("The calculation is longer than 500 characters.");
	if (/\d,\d{3}\b/.test(expression) && !/[a-z]\s*\(/i.test(expression)) fail("Leave out thousands commas: write 1000, not 1,000.");
	const value = new Parser(tokenize(expression), { angle: options.angle ?? "deg", ans: options.ans ?? 0 }).run();
	if (Number.isNaN(value)) fail("This calculation has no real answer.");
	if (!Number.isFinite(value)) fail("The answer is larger than about 1.8 × 10^308, the most this calculator can hold.");
	return value;
}

/** Fifteen significant digits: all that a double can promise. */
export function formatAnswer(value: number): string {
	const rounded = Number(value.toPrecision(15));
	if (rounded === 0) return "0";
	const size = Math.abs(rounded);
	const text = size >= 1e15 || size < 1e-6 ? rounded.toExponential().replace(/e\+?(-?\d+)$/, " × 10^$1") : String(rounded);
	return text.replace(/-/g, "−");
}
