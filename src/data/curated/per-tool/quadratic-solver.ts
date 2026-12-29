import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Enter a, b and c from ax² + bx + c = 0 and get both solutions in exact form and as decimals. For x² − 5x + 6 = 0 (a = 1, b = −5, c = 6) the roots are 2 and 3. When they are not whole numbers you still get the form a teacher wants to see: 2x² + 4x − 3 = 0 gives x = (−2 ± √10)/2, about −2.581 and 0.581.

## Before you type

Move everything to one side first, so that the other side is 0. For 3x² = 5x + 2 that gives 3x² − 5x − 2 = 0, which means a = 3, b = −5 and c = −2. Signs belong to the coefficients, and forgetting the minus on b is the most common way to get a wrong answer. A missing term counts as 0: x² − 9 has b = 0.

Coefficients may be whole numbers, decimals or fractions such as 3/4.

## What the discriminant tells you

The solver applies the quadratic formula, x = (−b ± √(b² − 4ac)) / 2a. The part under the root decides what kind of answer you get.

- Above zero: two real roots. The parabola crosses the x-axis twice.
- Exactly zero: one repeated root, where the curve touches the axis. x² − 6x + 9 = 0 has x = 3 only.
- Below zero: no real roots. The two solutions are complex, such as −1 ± 2i for x² + 2x + 5 = 0.

If your course has not covered complex numbers, "no real solution" is the answer to write in the last case.

## The other lines in the result

When the roots are whole numbers or fractions, the factored form is listed as well: 6x² + x − 2 is (3x + 2)(2x − 1). The vertex is the turning point of the parabola, at x = −b/2a, and it is what you need for problems about a greatest height or a lowest cost. The sum of the roots is −b/a and their product is c/a, which makes a fast check: 2 + 3 = 5 and 2 × 3 = 6.

## Difficult numbers

A calculator that uses ordinary decimals can miss a repeated root. For x² + 0.2x + 0.01 it may find a discriminant of 0.000000000000000007 and print two nearly equal roots. Here the arithmetic is done with exact fractions, so the discriminant is 0 and the single root is −0.1.

Very different sizes are safe for the same reason. x² + 100000000x + 1 has a root near −0.00000001 that simple programs round away to 0.

If a is 0 the equation is linear, and the solver says so and solves bx + c = 0. Cubic equations and systems of equations are outside its scope.`,
	features: [
		"Exact roots with simplified square roots, plus decimals to 12 digits",
		"Complex roots written as p ± qi",
		"Factored form whenever the roots are rational",
		"Discriminant, vertex, sum and product of the roots",
		"Accepts decimals and fractions as coefficients",
		"Solves the linear equation if a is 0",
	],
	howToUse: {
		name: "How to solve a quadratic equation",
		steps: [
			{ name: "Rearrange the equation", text: "Bring all terms to one side so it reads ax² + bx + c = 0." },
			{ name: "Fill in Coefficient a, b and c", text: "Include minus signs and enter 0 for a missing term." },
			{ name: "Press Solve equation", text: "The equation is printed at the top of the result, so you can see that it matches yours." },
			{ name: "Read Exact and Decimal", text: "Use the exact line for algebra and the decimal line for measurements." },
		],
	},
	faqs: [
		{ question: "Can every quadratic be factored?", answer: "Not with whole numbers or fractions. That works only when the discriminant is the square of a rational number. x² − 2 = 0 has the roots ±√2, so its factors contain a square root." },
		{ question: "What does the ± sign mean?", answer: "It stands for two answers in one line. (−2 ± √10)/2 means (−2 + √10)/2 and (−2 − √10)/2." },
		{ question: "How do I check a root?", answer: "Put it back into the equation. For x = 3 in x² − 5x + 6 you get 9 − 15 + 6 = 0." },
		{ question: "What does i stand for?", answer: "The imaginary unit, a number whose square is −1. It appears when the formula asks for the square root of a negative number." },
		{ question: "Does the solution change if I multiply the equation by 2?", answer: "No. 2x² − 10x + 12 = 0 has the same roots, 2 and 3. The discriminant and the height of the vertex do change." },
	],
	seoDescription: "Solve ax² + bx + c = 0 with exact roots such as (−2 ± √10)/2, decimals, complex roots, factored form, discriminant and vertex. Takes fractions too.",
};
