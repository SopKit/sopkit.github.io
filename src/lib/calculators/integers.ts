import { absBig, add, decimalText, floorDiv, fractionText, gcdBig, multiply, parseRational, rational, type Rational } from "./rational";

/** Largest number the prime tools accept: 20 digits. */
const PRIME_DIGITS = 20;
const WITNESSES = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n];

const show = (value: bigint) => String(value).replace("-", "−");

function modPow(base: bigint, exponent: bigint, modulus: bigint): bigint {
	let result = 1n;
	let b = base % modulus;
	for (let e = exponent; e > 0n; e >>= 1n) {
		if (e & 1n) result = (result * b) % modulus;
		b = (b * b) % modulus;
	}
	return result;
}

/**
 * Miller-Rabin with the first 13 primes as bases. That set is proven to make
 * no mistakes below 3,317,044,064,679,887,385,961,981 (Sorenson & Webster).
 */
export function isPrime(n: bigint): boolean {
	if (n < 2n) return false;
	for (const p of WITNESSES) if (n % p === 0n) return n === p;
	let d = n - 1n;
	let r = 0;
	while ((d & 1n) === 0n) {
		d >>= 1n;
		r++;
	}
	outer: for (const a of WITNESSES) {
		let x = modPow(a, d, n);
		if (x === 1n || x === n - 1n) continue;
		for (let i = 1; i < r; i++) {
			x = (x * x) % n;
			if (x === n - 1n) continue outer;
		}
		return false;
	}
	return true;
}

/** One non-trivial factor of an odd composite, Pollard rho with batched GCDs. */
function rhoFactor(n: bigint): bigint {
	for (let c = 1n; ; c++) {
		let x = 2n;
		let y = 2n;
		let product = 1n;
		const step = (v: bigint) => (v * v + c) % n;
		for (;;) {
			const [startX, startY] = [x, y];
			for (let i = 0; i < 64; i++) {
				x = step(x);
				y = step(step(y));
				product = (product * absBig(x - y)) % n;
			}
			let g = gcdBig(product, n);
			if (g === 1n) continue;
			if (g === n) {
				[x, y] = [startX, startY];
				do {
					x = step(x);
					y = step(step(y));
					g = gcdBig(absBig(x - y), n);
				} while (g === 1n);
			}
			if (g !== n) return g;
			break;
		}
	}
}

/** Prime factors in ascending order, with repeats. */
export function primeFactors(value: bigint): bigint[] {
	const factors: bigint[] = [];
	let rest = value;
	for (let p = 2n; p < 2000n && p * p <= rest; p += p === 2n ? 1n : 2n) {
		while (rest % p === 0n) {
			factors.push(p);
			rest /= p;
		}
	}
	const split = (n: bigint) => {
		if (n === 1n) return;
		if (isPrime(n)) factors.push(n);
		else {
			const factor = rhoFactor(n);
			split(factor);
			split(n / factor);
		}
	};
	split(rest);
	return factors.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

export function grouped(factors: bigint[]): [bigint, number][] {
	const groups = new Map<bigint, number>();
	for (const f of factors) groups.set(f, (groups.get(f) ?? 0) + 1);
	return [...groups.entries()];
}

export function factorText(value: bigint): string {
	return grouped(primeFactors(value))
		.map(([p, count]) => (count > 1 ? `${p}^${count}` : String(p)))
		.join(" × ");
}

export function nextPrime(value: bigint): bigint {
	let n = value < 2n ? 2n : value + 1n;
	while (!isPrime(n)) n++;
	return n;
}

export function previousPrime(value: bigint): bigint | null {
	for (let n = value - 1n; n >= 2n; n--) if (isPrime(n)) return n;
	return null;
}

export function divisors(value: bigint): bigint[] {
	let list = [1n];
	for (const [p, count] of grouped(primeFactors(value))) {
		const powers = Array.from({ length: count + 1 }, (_, i) => p ** BigInt(i));
		list = list.flatMap((d) => powers.map((q) => d * q));
	}
	return list.sort((a, b) => (a < b ? -1 : 1));
}

function wholeNumber(raw: string): bigint {
	const text = String(raw ?? "").trim().replace(/[−–]/g, "-");
	if (!text) throw new Error("Enter a whole number to test, such as 97.");
	const plain = /^[+-]?\d{1,3}([ ,_]\d{3})+$/.test(text) ? text.replace(/[ ,_]/g, "") : text;
	if (/^[+-]?\d*\.\d+$/.test(plain)) throw new Error("Only whole numbers can be prime. Remove the decimal part.");
	if (!/^[+-]?\d+$/.test(plain)) throw new Error("Enter one whole number, using digits only.");
	return BigInt(plain);
}

export function primeReport(raw: string): string {
	const n = wholeNumber(raw);
	if (String(absBig(n)).length > PRIME_DIGITS) throw new Error(`Numbers up to ${PRIME_DIGITS} digits can be tested here.`);
	if (n < 2n) {
		const why = n === 1n ? "It has only one divisor, itself, and a prime needs exactly two." : n === 0n ? "Every whole number divides 0, so it has endless divisors." : "Primes are counted among whole numbers greater than 1.";
		return [`${show(n)} is not a prime number. ${why}`, "Next prime: 2"].join("\n");
	}
	const before = previousPrime(n);
	const neighbours = [`Previous prime: ${before ?? "none, 2 is the first"}`, `Next prime: ${nextPrime(n)}`];
	if (isPrime(n)) return [`${n} is a prime number.`, `Its only divisors are 1 and ${n}.`, ...neighbours].join("\n");
	const factors = primeFactors(n);
	const count = grouped(factors).reduce((total, [, c]) => total * (c + 1), 1);
	return [
		`${n} is not a prime number. It is divisible by ${factors[0]}.`,
		`Prime factorization: ${factorText(n)}`,
		`Divisors (${count}): ${count <= 200 ? divisors(n).join(", ") : "too many to list"}`,
		...neighbours,
	].join("\n");
}

export function lcmBig(a: bigint, b: bigint): bigint {
	return a === 0n || b === 0n ? 0n : absBig((a / gcdBig(a, b)) * b);
}

export function gcdLcmReport(raw: string): string {
	const tokens = String(raw ?? "").trim().replace(/[−–]/g, "-").split(/[\s,;]+/).filter(Boolean);
	const bad = tokens.find((t) => !/^[+-]?\d+$/.test(t));
	if (bad) throw new Error(`“${bad.slice(0, 30)}” is not a whole number. GCD and LCM are worked out for whole numbers only.`);
	if (tokens.length < 2) throw new Error("Enter at least two whole numbers, separated by commas or spaces.");
	if (tokens.length > 50) throw new Error("Enter up to 50 numbers at a time.");
	if (tokens.some((t) => t.length > 1000)) throw new Error("Each number can have up to 1,000 digits.");
	const numbers = tokens.map(BigInt);
	const gcd = numbers.reduce(gcdBig, 0n);
	const lcm = numbers.reduce(lcmBig, 1n);
	const lines = [`GCD: ${gcd}`, `LCM: ${lcm}`];
	if (gcd === 0n) lines.push("Every number divides 0, so the GCD of zeros is set to 0 by convention.");
	else if (lcm === 0n) lines.push("0 is a multiple of every number, so a list that contains 0 has LCM 0.");
	else if (gcd === 1n) lines.push(numbers.length === 2 ? "The two numbers are coprime: 1 is their only shared divisor." : "No whole number above 1 divides every number in the list.");

	const factorable = numbers.map(absBig).filter((n, i, all) => n > 1n && String(n).length <= PRIME_DIGITS && all.indexOf(n) === i);
	if (factorable.length && factorable.length <= 12) lines.push("", "Prime factors", ...factorable.map((n) => (isPrime(n) ? `${n} is prime` : `${n} = ${factorText(n)}`)));

	const steps: string[] = [];
	let running = absBig(numbers[0]);
	for (const next of numbers.slice(1).map(absBig)) {
		let [x, y] = running > next ? [running, next] : [next, running];
		while (y !== 0n) {
			steps.push(`${x} = ${x / y} × ${y} + ${x % y}`);
			[x, y] = [y, x % y];
		}
		running = x;
	}
	if (steps.length && steps.length <= 40) lines.push("", "Euclid's method (the last remainder above 0 is the GCD)", ...steps);
	return lines.join("\n");
}

export function moduloReport(rawA: string, rawB: string): string {
	const a = parseRational(rawA, "the dividend");
	const b = parseRational(rawB, "the divisor");
	if (b.n === 0n) throw new Error("Division by 0 is undefined, so there is no remainder. Enter another divisor.");
	// Over a common denominator the division is between whole numbers.
	const [x, y] = [a.n * b.d, b.n * a.d];
	const unit = a.d * b.d;
	const floor = floorDiv(x, y);
	const trunc = x / y;
	const num = (value: Rational) => (decimalText(value).exact ? decimalText(value).text : fractionText(value));
	const [ta, tb] = [num(a), num(b)];
	const modulo = rational(x - floor * y, unit);
	const remainder = rational(x - trunc * y, unit);
	const euclid = rational(((x % y) + absBig(y)) % absBig(y), unit);
	const wrap = (text: string) => (text.startsWith("−") ? `(${text})` : text);
	const lines = [
		`${ta} mod ${wrap(tb)} = ${num(modulo)}`,
		"",
		`Floored: ${num(modulo)}, quotient ${show(floor)} (Python and Ruby %, Excel and Google Sheets MOD)`,
		`Truncated: ${num(remainder)}, quotient ${show(trunc)} (C, C++, Java, JavaScript, Go and Rust %)`,
		`Euclidean: ${num(euclid)}, never negative (used in number theory)`,
		"",
		`Check: ${wrap(tb)} × ${wrap(show(floor))} + ${wrap(num(modulo))} = ${num(add(multiply(b, rational(floor)), modulo))}`,
	];
	if (modulo.n === 0n) lines.push(`${ta} divides evenly by ${tb}.`);
	return lines.join("\n");
}
