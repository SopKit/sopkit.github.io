import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Raise a base to a power and take the matching root in the same step. With base 8 and exponent 3 you get 8^3 = 512 and the cube root of 8, which is 2. Whole-number powers keep all their digits: 2^64 is 18446744073709551616, where a spreadsheet shows 1.84467E+19.

## Powers of every kind

- Whole exponents repeat a multiplication: 2^10 is ten twos multiplied together, 1,024.
- A negative exponent means one divided by the power. 8^(−3) is 1 ÷ 512 = 0.001953125, and the fraction 1/512 is shown next to it.
- A fractional exponent is a root. 27^(2/3) is the cube root of 27, squared: 3^2 = 9. Type it as 2/3; rounding it to 0.667 would give 9.01.
- Anything to the power 0 is 1, because each step down divides by the base once more: 2^2 = 4, 2^1 = 2, 2^0 = 1.

The debated case is 0^0. Algebra and nearly all software set it to 1, and so does this page, with a note that it has no fixed value as a limit in calculus.

## Growth in practice

Decimal bases are worked out exactly as well, which is useful for repeated percentages. Something that grows by 5% ten times is multiplied by 1.05^10 = 1.62889462677744140625, so it is up about 62.9%, not 50%.

## Negative bases

A minus sign disappears with an even exponent and stays with an odd one: (−4)^2 = 16 and (−2)^3 = −8. The base field already treats −4 as (−4), so you do not need brackets. On paper −4^2 without brackets means −16.

Roots follow the same pattern. The cube root of −8 is −2. The square root of −4 is not a real number, and the calculator says so. For an even root of a positive number there are two answers: 4 × 4 and −4 × −4 are both 16.

## Very large results

Whole results are printed in full up to 10,000 digits, with the digit count and scientific notation. Past that only the short form appears, for example 2^100000 ≈ 9.99002 × 10^30102. Roots and other values that never end are rounded to 12 digits and marked with ≈.`,
	features: [
		"Exact whole-number and decimal powers, up to 10,000 digits",
		"Negative, fractional and decimal exponents",
		"The matching nth root for whole exponents of 2 or more",
		"Fraction form for negative powers",
		"Correct signs for negative bases, and a clear note when no real answer exists",
		"Scientific notation and digit count for long results",
	],
	howToUse: {
		name: "How to calculate powers and roots",
		steps: [
			{ name: "Enter the Base", text: "Any number, including negatives, decimals and fractions such as 3/4." },
			{ name: "Enter the Exponent or root degree", text: "Use 3 for a cube and a cube root, −2 for one over a square, or 1/2 for a square root." },
			{ name: "Press Calculate power and root", text: "Power and Root appear in separate boxes, each with its own copy button." },
		],
	},
	faqs: [
		{ question: "How do I calculate a square root with this?", answer: "Enter the number as the base and 2 as the degree, then read the Root box. An exponent of 1/2 gives the same value in the Power box." },
		{ question: "What is 2 to the power of 0?", answer: "1. Every number except 0 gives 1 when raised to the power 0, and 0^0 is normally taken as 1 too." },
		{ question: "What does a negative exponent do?", answer: "It turns the power into its reciprocal. 10^(−2) is 1/100 or 0.01. It does not make the result negative." },
		{ question: "How do I multiply powers with the same base?", answer: "Add the exponents: 2^3 × 2^4 = 2^7 = 128. To divide, subtract them." },
		{ question: "Is (2^3)^2 the same as 2^(3^2)?", answer: "No. The first is 8^2 = 64, the second is 2^9 = 512. Without brackets 2^3^2 is read as the second." },
	],
	seoDescription: "Calculate powers and nth roots with exact digits: 2^64 in full, negative and fractional exponents, negative bases, and results up to 10,000 digits.",
};
