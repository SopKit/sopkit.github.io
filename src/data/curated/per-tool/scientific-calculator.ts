import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a whole calculation the way you would write it, such as sin(30) + 2^3 + 5!, and the answer appears as you type: 128.5. The keys below the box insert functions and symbols if you would rather tap. Degrees or Radians is chosen at the top, and it is worth a glance first, because sin(30) is 0.5 in degrees and −0.988 in radians.

## What the calculator does with your input

Brackets come first, then factorials and percent, powers, multiplication and division, and last addition and subtraction. Three cases often cause disagreements between calculators:

- −3^2 is −9, because the power is worked out before the minus sign. Write (−3)^2 to get 9.
- 2^3^2 is read from the right, as 2^9 = 512.
- 6÷2(1+2) is 9. A missing times sign counts as ordinary multiplication, so the division happens first. Add brackets if you mean 6÷(2(1+2)), which is 1.

log means base 10 and ln means base e, as on a pocket calculator. Many programming languages use log for the natural logarithm, so watch out when you copy formulas from code. For another base, write it second: log(8, 2) is 3.

## Percent, remainders and combinations

A percentage after plus or minus refers to the number before it, so 200 + 10% is 220 and 200 − 10% is 180. After a times sign it is a plain hundredth: 50% × 80 is 40. For a remainder use mod, as in 17 mod 5, which is 2.

nCr(52, 5) gives 2,598,960, the number of five-card poker hands, and nPr counts arrangements where order matters. The nCr key and the comma key are on the pad; nPr, sinh, cosh, tanh, sec, csc, cot, abs and round can be typed.

## Keeping results

Press = or Enter to add a line to History. Tapping a line there brings the calculation back for editing, with the angle setting it used. Ans stands for the latest saved result. The list holds twelve entries and is gone when you leave the page, since nothing is stored.

## How exact is it?

Answers show up to 15 significant digits. That hides the small errors of computer arithmetic, so 0.1 + 0.2 is 0.3 and sin(180) is 0. It also means that whole numbers above about 10^15 appear in rounded form with a power of ten. The top of the range is about 1.8 × 10^308, which is why 170! works and 171! does not.

Results are real numbers only. √(−4), log(0) and tan(90) return a sentence that explains the problem instead of NaN or Infinity.`,
	features: [
		"Live answer while you type or tap",
		"Degrees and radians for all trigonometric functions and their inverses",
		"log in base 10 or any other base, ln, powers, square and cube roots",
		"Factorials up to 170, combinations and permutations",
		"Percent that behaves like a pocket calculator: 200 + 10% = 220",
		"History of twelve results that can be reopened, plus Ans",
		"Plain-language messages for division by 0, missing brackets and undefined values",
	],
	howToUse: {
		name: "How to use the scientific calculator",
		steps: [
			{ name: "Set the angle unit", text: "Choose Degrees or Radians above the Calculation box. It only affects trigonometric functions." },
			{ name: "Enter the calculation", text: "Type it or use the keys. A bracket left open at the end is closed for you." },
			{ name: "Press = to keep it", text: "The result moves to History, and the Ans key can use it in the next calculation." },
			{ name: "Copy or go back", text: "Copy takes the answer as a plain number. Tap a line in History to edit that calculation again." },
		],
	},
	faqs: [
		{ question: "Why is my sine answer wrong?", answer: "The angle unit is usually the reason. Schoolwork with angles such as 30 or 45 needs Degrees; formulas with π need Radians." },
		{ question: "How do I type an inverse sine?", answer: "Use the sin⁻¹ key, or type asin or arcsin. asin(0.5) is 30 in degrees." },
		{ question: "How do I enter powers of ten?", answer: "Write 1.5e6 for 1,500,000 or 2e-3 for 0.002. 1.5 × 10^6 works too." },
		{ question: "Why does the calculator reject 1,000?", answer: "Commas separate the values of functions such as nCr(5, 2), so a comma inside a number would be ambiguous. Write 1000." },
		{ question: "What does (−8)^(1/3) give?", answer: "A message, because 1/3 is stored as a rounded decimal and fractional powers of negative numbers are not real in general. The ∛ key gives the expected −2." },
		{ question: "Can it draw graphs or solve equations?", answer: "No, it evaluates one expression at a time. The quadratic equation solver on this site handles ax² + bx + c = 0." },
	],
	seoDescription: "Scientific calculator with live answers, degrees and radians, log in any base, powers, roots, factorials to 170!, nCr and a reusable history of 12 results.",
};
