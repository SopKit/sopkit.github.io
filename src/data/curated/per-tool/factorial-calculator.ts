import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `n! is the product of all whole numbers from 1 to n: 5! = 5 × 4 × 3 × 2 × 1 = 120. This calculator writes out every digit for n up to 10,000. A normal calculator gives up at 69! or 170! and rounds long before that.

30! is 265252859812191058636308480000000. Below the number you see that it has 33 digits, ends in 7 zeros and is about 2.652529 × 10^32.

## What factorials count

They count orders. Five books can stand on a shelf in 5! = 120 ways: five choices for the first place, four for the second, and so on. A deck of cards has 52! possible orders, a number with 68 digits, so a well shuffled deck is almost certainly in an order nobody has seen before.

Dividing by factorials removes the orders you do not care about. Choosing 2 people out of 5 gives 5! ÷ (2! × 3!) = 10 pairs.

## Why 0! is 1

There is one way to arrange an empty shelf: leave it empty. The pattern agrees. Each factorial divided by its n gives the one before it, so 3! ÷ 3 = 2!, 2! ÷ 2 = 1!, and 1! ÷ 1 = 0! = 1.

## Counting the zeros at the end

A zero at the end needs a factor of 10, which is 2 × 5. Twos are plentiful, so the number of fives decides. In 100! there are 20 multiples of 5, and four of them (25, 50, 75 and 100) contain a second 5. That makes 24 zeros, which matches the 24 the calculator reports. This is a favourite question in interviews and competitions.

## Size and speed

Factorials grow faster than any power. 10! is 3,628,800, 20! already has 19 digits, 1,000! has 2,568 and 10,000! has 35,660. The limit of 10,000 keeps the page responsive and the result short enough to copy into a document.

Negative numbers and decimals are turned away. Values such as (1/2)! can be defined with the gamma function, but that is a different calculation and not included here.`,
	features: [
		"All digits of n! for any whole number from 0 to 10,000",
		"Number of digits and number of zeros at the end",
		"Scientific notation with seven significant digits",
		"The multiplication written out for n up to 12",
		"Copy button for the full number",
	],
	howToUse: {
		name: "How to calculate a factorial",
		steps: [
			{ name: "Enter n", text: "Type a whole number from 0 to 10,000. Writing 25! with the exclamation mark works too." },
			{ name: "Press Calculate n!", text: "The full number appears in the first box. Scroll inside it for very long results." },
			{ name: "Look at About this number", text: "It lists the digits, the zeros at the end and the short form in powers of ten." },
		],
	},
	faqs: [
		{ question: "What is 10 factorial?", answer: "10! = 3,628,800. It is also exactly the number of seconds in six weeks." },
		{ question: "Is 0! really 1?", answer: "Yes, by definition, because there is one way to arrange zero things. Formulas for combinations would break without it." },
		{ question: "Why does my calculator show an error at 70!?", answer: "Many pocket calculators can only display numbers below 10^100, and 70! is just above that. Programs that use standard decimals stop after 170!." },
		{ question: "How many zeros does 100! have at the end?", answer: "24. Divide 100 by 5 and by 25 and add the whole parts: 20 + 4." },
		{ question: "What is a double factorial?", answer: "n!! multiplies every second number, so 7!! = 7 × 5 × 3 × 1 = 105. It is not the factorial of a factorial, and this page does not calculate it." },
	],
	seoDescription: "Get every digit of n! for whole numbers from 0 to 10,000, with the digit count, the number of zeros at the end and the value in scientific notation.",
};
