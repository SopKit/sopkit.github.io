import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `The modulo is what is left over after dividing: 17 mod 5 is 2, because 5 fits three times into 17 and 2 remains. With positive numbers everyone agrees on the answer. With negative numbers there are three definitions in use, and this calculator shows all of them.

## Why −13 mod 5 can be 2 or −3

Both statements below are true:

- −13 = 5 × (−3) + 2
- −13 = 5 × (−2) − 3

The first rounds the quotient down, the second rounds it towards zero. The remainder changes with it.

- Floored: the result takes the sign of the divisor. Python and Ruby use it for %, and so does the MOD function in Excel and Google Sheets. Here it is 2.
- Truncated: the result takes the sign of the dividend. This is % in C, C++, Java, JavaScript, Go and Rust. Here it is −3.
- Euclidean: the result is never negative, whatever the signs. Number theory uses this one. Here it is 2 again, but for −13 and −5 it is 2 while the floored result is −3.

If code moved from Python to JavaScript suddenly returns negative numbers, this is the reason. In JavaScript ((a % n) + n) % n gives the floored version.

## Everyday modulo

- Clocks: 50 hours after 9 o'clock is (9 + 50) mod 12 = 11 o'clock.
- Weekdays: 100 mod 7 is 2, so 100 days after a Monday is a Wednesday.
- Odd or even: a number is even when it is 0 mod 2.
- Taking turns: with 4 players, turn number 23 belongs to the player at position 23 mod 4 = 3.

Clock arithmetic has one trap. 24 mod 12 is 0, which a clock shows as 12.

## Long numbers and decimals

Whole numbers of any practical length work. 123456789012345678901234567890 mod 97 is 52, the kind of sum behind the check digits of an IBAN. A spreadsheet cannot do it, because it keeps only 15 digits.

Decimals are allowed too. 5.5 mod 2 is 1.5, which is how you bring an angle or a time back into range. The arithmetic is exact, so 0.3 mod 0.1 is 0. Most programming languages return 0.09999999999999998 for that.

A divisor of 0 has no remainder and is refused.`,
	features: [
		"Floored, truncated and Euclidean results side by side",
		"Names the languages and spreadsheets that use each one",
		"Quotient for the floored and truncated versions",
		"Check line that multiplies the answer back",
		"Exact for very long integers and for decimals",
	],
	howToUse: {
		name: "How to calculate a modulo",
		steps: [
			{ name: "Enter the Dividend", text: "The number that is divided. It can be negative or a decimal." },
			{ name: "Enter the Divisor", text: "The number you divide by, also called the modulus. It cannot be 0." },
			{ name: "Press Calculate modulo", text: "The first line is the floored answer. Pick the line that names your programming language if a sign is involved." },
		],
	},
	faqs: [
		{ question: "Is modulo the same as remainder?", answer: "For two positive numbers, yes. If exactly one of them is negative and the division is not even, the two differ by one divisor." },
		{ question: "What is 5 mod 10?", answer: "5. When the first number is smaller than the second and both are positive, nothing is taken away and the number itself is left." },
		{ question: "What does 'a ≡ b mod n' mean?", answer: "That a and b leave the same remainder when divided by n. 17 ≡ 2 mod 5, and so is 32." },
		{ question: "How do I get the remainder on a normal calculator?", answer: "Divide, drop the decimals, multiply that whole number by the divisor and subtract from the start. 17 ÷ 5 = 3.4, 3 × 5 = 15, 17 − 15 = 2." },
		{ question: "What does the % sign mean in code?", answer: "The remainder operator, not a percentage. In Python and Ruby it follows the divisor's sign, in most C-like languages the dividend's." },
	],
	seoDescription: "Calculate a mod b for negative numbers, decimals and very long integers. Shows the floored, truncated and Euclidean results and which languages use each.",
};
