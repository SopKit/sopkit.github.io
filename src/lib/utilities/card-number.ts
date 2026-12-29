// Card number checks for people who build payment forms. The check digit rule (Luhn) finds
// typing mistakes. It says nothing about whether a card was issued or has money on it.

/** Sum used by the Luhn rule: every second digit from the right is doubled. */
export function luhnSum(digits: string): number {
	let sum = 0;
	for (let i = 0; i < digits.length; i++) {
		let d = Number(digits[digits.length - 1 - i]);
		if (i % 2 === 1) {
			d *= 2;
			if (d > 9) d -= 9;
		}
		sum += d;
	}
	return sum;
}

export function passesLuhn(digits: string): boolean {
	return /^\d+$/.test(digits) && /[1-9]/.test(digits) && luhnSum(digits) % 10 === 0;
}

/** The digit that has to follow `body` to make it pass. */
export function checkDigit(body: string): string {
	return String((10 - (luhnSum(`${body}0`) % 10)) % 10);
}

export interface CardPattern {
	brand: string;
	starts: RegExp;
	lengths: readonly number[];
}

/** Leading digits and lengths of the larger networks. RuPay shares 60 and 65 with Discover. */
export const PATTERNS: readonly CardPattern[] = [
	{ brand: "Visa", starts: /^4/, lengths: [13, 16, 19] },
	{ brand: "Mastercard", starts: /^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/, lengths: [16] },
	{ brand: "American Express", starts: /^3[47]/, lengths: [15] },
	{ brand: "Discover or RuPay", starts: /^(6011|64[4-9]|65|60)/, lengths: [16, 17, 18, 19] },
	{ brand: "Diners Club", starts: /^(30[0-5]|3095|3[689])/, lengths: [14, 15, 16, 17, 18, 19] },
	{ brand: "JCB", starts: /^35(2[89]|[3-8])/, lengths: [16, 17, 18, 19] },
	{ brand: "UnionPay", starts: /^62/, lengths: [16, 17, 18, 19] },
	{ brand: "RuPay", starts: /^(81|82|508)/, lengths: [16] },
];

export interface CardCheck {
	digits: string;
	error: string | null;
	luhn: boolean;
	pattern: CardPattern | null;
	lengthOk: boolean;
	/** Last digit that would make the rest of the number pass, when it fails. */
	expected: string | null;
}

/** Spaces and dashes are ignored. Null for an empty field. */
export function checkCardNumber(raw: string): CardCheck | null {
	const digits = raw.replace(/[\s-]/g, "");
	if (digits === "") return null;
	const base = { digits, luhn: false, pattern: null, lengthOk: false, expected: null };
	if (!/^\d+$/.test(digits)) return { ...base, error: "Use digits only. Spaces and dashes are fine." };
	if (digits.length < 12 || digits.length > 19) return { ...base, error: `Card numbers have 12 to 19 digits. This one has ${digits.length}.` };
	const pattern = PATTERNS.find((p) => p.starts.test(digits)) ?? null;
	const luhn = passesLuhn(digits);
	return {
		digits,
		error: null,
		luhn,
		pattern,
		lengthOk: pattern ? pattern.lengths.includes(digits.length) : true,
		expected: luhn ? null : checkDigit(digits.slice(0, -1)),
	};
}

export interface TestCard {
	brand: string;
	number: string;
	note: string;
}

/** Published by Stripe for its test mode (docs.stripe.com/testing). */
export const PUBLISHED_TEST_CARDS: readonly TestCard[] = [
	{ brand: "Visa", number: "4242424242424242", note: "3-digit CVC" },
	{ brand: "Mastercard", number: "5555555555554444", note: "3-digit CVC" },
	{ brand: "Mastercard, 2-series", number: "2223003122003222", note: "3-digit CVC" },
	{ brand: "American Express", number: "378282246310005", note: "15 digits, 4-digit CVC" },
	{ brand: "Discover", number: "6011111111111117", note: "3-digit CVC" },
	{ brand: "Diners Club", number: "3056930009020004", note: "16 digits" },
	{ brand: "JCB", number: "3566002020360505", note: "3-digit CVC" },
	{ brand: "UnionPay", number: "6200000000000005", note: "3-digit CVC" },
	{ brand: "Visa, wrong check digit", number: "4242424242424241", note: "Has to be refused by your form" },
];

/**
 * A made-up 16-digit number for testing a form. It starts with 4000 00, the start of many of
 * Stripe's own test numbers, so it does not land in a random bank's range.
 */
export function madeUpTestNumber(random: () => number, valid: boolean): string {
	let body = "400000";
	while (body.length < 15) body += Math.floor(random() * 10);
	const good = Number(checkDigit(body));
	return body + (valid ? good : (good + 1 + Math.floor(random() * 9)) % 10);
}

export function groupCard(digits: string): string {
	if (/^3[47]/.test(digits) && digits.length === 15) return `${digits.slice(0, 4)} ${digits.slice(4, 10)} ${digits.slice(10)}`;
	return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}
