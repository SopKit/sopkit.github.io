/** The working behind a conversion between bases 2, 8, 10 and 16, the way it is taught. */
import type { ByteBase } from "../dev/text-bytes";
import { readToken, type Width } from "./base-convert";

export interface Working {
	/** What the rows show, in one sentence. */
	method: string;
	head: string[];
	rows: string[][];
	/** The last step, below the table. */
	result: string;
}

const MAX_ROWS = 32;
const BITS: Record<2 | 8 | 16, number> = { 2: 1, 8: 3, 16: 4 };
const DIGIT: Record<ByteBase, string> = { 2: "Bit", 8: "Octal digit", 10: "Digit", 16: "Hex digit" };
const COUNT: Record<number, string> = { 3: "three", 4: "four" };

const power = (base: number, exponent: number) => `${base}${Array.from(String(exponent), (digit) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(digit)]).join("")}`;
const digitText = (value: bigint, base: ByteBase) => value.toString(base).toUpperCase();
const cut = (bits: string, size: number) => bits.padStart(Math.ceil(bits.length / size) * size, "0").match(new RegExp(`.{${size}}`, "g")) ?? [];

function toDecimal(digits: string, from: 2 | 8 | 16, value: bigint): Working {
	const products: bigint[] = [];
	const rows = Array.from(digits, (digit, index) => {
		const exponent = digits.length - 1 - index;
		const place = BigInt(from) ** BigInt(exponent);
		const amount = BigInt(Number.parseInt(digit, 16));
		products.push(amount * place);
		return [amount > 9n ? `${digit} = ${amount}` : digit, `${power(from, exponent)} = ${place}`, String(amount * place)];
	});
	const parts = products.filter((product) => product);
	const sum = parts.length > 1 && parts.length <= 12 ? `${parts.join(" + ")} = ${value}` : `The last column adds up to ${value}`;
	return { method: `Multiply each digit by its place value, a power of ${from}, and add the results.`, head: [DIGIT[from], "Place value", "Digit × place value"], rows, result: `${sum}.` };
}

function fromDecimal(value: bigint, to: 2 | 8 | 16): Working {
	const base = BigInt(to);
	const rows: string[][] = [];
	for (let rest = value; rest > 0n || !rows.length; rest /= base) {
		const left = rest % base;
		rows.push([`${rest} ÷ ${to}`, String(rest / base), left > 9n ? `${left} = ${digitText(left, to)}` : String(left)]);
	}
	return { method: `Divide by ${to} again and again and keep each remainder.`, head: ["Division", "Quotient", "Remainder"], rows, result: `Read the remainders from the last row up: ${digitText(value, to)}.` };
}

function throughBits(digits: string, from: 2 | 8 | 16, to: 2 | 8 | 16, value: bigint): Working {
	const answer = digitText(value, to);
	if (from === 2) {
		const size = BITS[to];
		const rows = cut(digits, size).map((group) => {
			const places = Array.from(group, (bit, index) => (bit === "1" ? 2 ** (size - 1 - index) : 0)).filter(Boolean);
			return [group, places.join(" + ") || "0", digitText(BigInt(`0b${group}`), to)];
		});
		return { method: `Cut the bits into groups of ${COUNT[size]} from the right. Each group is one digit.`, head: [`${COUNT[size][0].toUpperCase()}${COUNT[size].slice(1)} bits`, "Value", DIGIT[to]], rows, result: `Read from the first row down: ${answer}.` };
	}
	const size = BITS[from];
	const groups = Array.from(digits, (digit) => Number.parseInt(digit, 16).toString(2).padStart(size, "0"));
	const rows = groups.map((bits, index) => [digits[index], String(Number.parseInt(digits[index], 16)), bits]);
	const head = [DIGIT[from], "Value", `${COUNT[size][0].toUpperCase()}${COUNT[size].slice(1)} bits`];
	if (to === 2) return { method: `Write each digit as ${COUNT[size]} bits.`, head, rows, result: `Put together: ${groups.join(" ")}.` };
	return { method: `Write each digit as ${COUNT[size]} bits, then cut the same bits into groups of ${COUNT[BITS[to]]} from the right.`, head, rows, result: `${groups.join(" ")} becomes ${cut(value.toString(2), BITS[to]).join(" ")}, which is ${answer}.` };
}

/** Null when the number is too long to show step by step. Throws for the same input as the converter does. */
export function workOut(token: string, from: ByteBase, to: ByteBase, width: Width = 0): Working | null {
	const { digits: raw, negative } = readToken(token, from);
	const digits = raw.replace(/^0+(?=.)/, "").toUpperCase();
	if (digits.length > MAX_ROWS) return null;
	const size = 1n << BigInt(width);
	let value = BigInt((from === 2 ? "0b" : from === 8 ? "0o" : from === 16 ? "0x" : "") + digits);
	const before = negative && from === 10 && width ? `In ${width} bits, −${value} is stored as ${size} − ${value} = ${size - value}. ` : negative ? "Leave the minus sign out and put it back at the end. " : "";
	if (negative && from === 10 && width) value = size - value;
	const working = to === 10 ? toDecimal(digits, from as 2 | 8 | 16, value) : from === 10 ? fromDecimal(value, to) : throughBits(digits, from, to, value);
	if (working.rows.length > MAX_ROWS) return null;
	const padded = Math.ceil(width / Math.log2(to));
	const zeros = width && from === 10 && value.toString(to).length < padded ? ` Zeros in front fill it up to ${padded} digits.` : "";
	const after = width && to === 10 && value >= size >> 1n ? ` The first of the ${width} bits is 1, so take away ${size}: the number is −${size - value}.` : "";
	return { ...working, method: before + working.method, result: working.result + zeros + after };
}
