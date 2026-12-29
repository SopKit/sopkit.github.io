import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Add, subtract, multiply or divide two fractions and see the answer in lowest terms, as a mixed number and as a decimal, with the working underneath. 3/4 + 2/5 comes out as 23/20, which is 1 3/20 or 1.15.

You can type a fraction (5/8), a mixed number (2 1/3), a whole number (4), a decimal (0.125) or a symbol such as ½. Put a minus sign in front for a negative value. Mixed numbers need a space between the whole part and the fraction, otherwise 2 1/3 turns into 21/3.

## Adding and subtracting

Fractions can only be added when their bottoms match. For 5/6 − 1/4 the lowest common denominator is 12, so the sum becomes 10/12 − 3/12 = 7/12.

Adding tops and bottoms separately is the classic mistake. 1/2 + 1/3 is not 2/5, which would be less than the half you started with. It is 3/6 + 2/6 = 5/6.

## Multiplying and dividing

Multiplying is easier: top times top, bottom times bottom, then simplify. 2/3 × 9/10 is 18/30, and dividing both by 6 leaves 3/5. No common denominator is needed.

To divide, turn the second fraction upside down and multiply. 3/8 ÷ 9/4 is 3/8 × 4/9 = 12/72 = 1/6. Only the second one is flipped. A quick check is to ask how many times the second fits into the first: 9/4 is bigger than 3/8, so the answer has to be below 1.

In recipes and carpentry the numbers are mostly mixed. Halving 2 1/3 cups means 2 1/3 ÷ 2, which is 7/6, or 1 1/6 cups. A board of 5 1/2 inches less a 3/8 inch cut leaves 5 1/8.

## Exact answers

The calculation runs on whole numbers, not decimals, so 1/3 + 1/3 + 1/3 worked out in two rounds is exactly 1. Decimals you type are turned into fractions first: 0.125 is 1/8. A decimal that never ends is shown to twelve digits and marked "about", because 0.333333333333 is not quite 1/3.

A zero on the bottom of a fraction, or dividing by a fraction equal to 0, has no answer and is refused with a message. The calculator takes two values at a time. For a longer sum, copy the result into First fraction and go on. To simplify a single fraction, multiply it by 1.`,
	features: [
		"Four operations on fractions, mixed numbers, whole numbers and decimals",
		"Result in lowest terms, plus the mixed number and the decimal",
		"Working with the common denominator or the flipped fraction written out",
		"Understands symbols such as ½ and ¾ and negative values",
		"Marks rounded decimals with the word about",
	],
	howToUse: {
		name: "How to calculate with fractions",
		steps: [
			{ name: "Fill in the First fraction", text: "Write it with a slash, such as 3/4, or as a mixed number with a space, such as 1 1/2." },
			{ name: "Choose the Operation", text: "Add, Subtract, Multiply or Divide." },
			{ name: "Fill in the Second fraction", text: "For division this is the one you divide by." },
			{ name: "Press Calculate", text: "The first line is the simplified answer and the Working lines show how it was reached." },
		],
	},
	faqs: [
		{ question: "How do I turn an improper fraction into a mixed number?", answer: "Divide the top by the bottom. The quotient is the whole part and the remainder stays over the same bottom: 23/20 is 1 with 3 left, so 1 3/20." },
		{ question: "How do I add a whole number to a fraction?", answer: "Type the whole number by itself. 4 + 2/3 is treated as 4/1 + 2/3 and gives 14/3, or 4 2/3." },
		{ question: "Why do you flip the second fraction when dividing?", answer: "Dividing by a number is the same as multiplying by its reciprocal. Dividing by 1/2 asks how many halves there are, which doubles the amount." },
		{ question: "Can I use fractions with different denominators?", answer: "Yes. The lowest common denominator is found for you and shown in the working." },
		{ question: "Why does 2/4 come out as 1/2?", answer: "Answers are always reduced by the largest number that divides both parts. 2/4 and 1/2 are the same amount." },
	],
	seoDescription: "Add, subtract, multiply or divide fractions, mixed numbers and decimals. Gives the simplified fraction, mixed number and decimal with the working shown.",
};
