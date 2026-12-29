export const FACTORIAL_MAX = 10_000;

export function factorial(n: number): bigint {
	let product = 1n;
	for (let i = 2; i <= n; i++) product *= BigInt(i);
	return product;
}

/** How often 5 divides n!, which is the number of zeros at its end. */
export function trailingZeros(n: number): number {
	let zeros = 0;
	for (let power = 5; power <= n; power *= 5) zeros += Math.floor(n / power);
	return zeros;
}

export function factorialReport(raw: string | number): { name: string; text: string }[] {
	const text = String(raw ?? "").trim().replace(/!$/, "").replace(/−/g, "-");
	if (!text) throw new Error("Enter a whole number such as 10.");
	if (!/^[+-]?\d+$/.test(text)) throw new Error("A factorial is defined for whole numbers: 0, 1, 2, 3 and so on. Fractions need the gamma function, which this page does not cover.");
	const n = Number(text);
	if (n < 0) throw new Error("Negative numbers have no factorial. Enter 0 or a larger whole number.");
	if (n > FACTORIAL_MAX) throw new Error(`Enter a number up to ${FACTORIAL_MAX.toLocaleString("en-US")}. ${FACTORIAL_MAX.toLocaleString("en-US")}! already has 35,660 digits.`);
	const digits = String(factorial(n));
	const facts = [`Digits: ${digits.length.toLocaleString("en-US")}`, `Zeros at the end: ${trailingZeros(n).toLocaleString("en-US")}`];
	if (digits.length > 7) {
		const rounded = (Number(digits.slice(0, 16)) / 1e15).toFixed(6);
		facts.push(`Scientific notation: about ${rounded} × 10^${digits.length - 1}`);
	}
	if (n >= 2 && n <= 12) facts.push(`Working: ${Array.from({ length: n }, (_, i) => n - i).join(" × ")} = ${digits}`);
	if (n === 0) facts.push("0! is 1 because there is exactly one way to arrange nothing.");
	return [
		{ name: `${n}!`, text: digits },
		{ name: "About this number", text: facts.join("\n") },
	];
}
