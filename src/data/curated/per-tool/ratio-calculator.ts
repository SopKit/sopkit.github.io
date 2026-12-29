import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `To simplify a ratio, divide both sides by their greatest common divisor: 6 : 8 becomes 3 : 4. To scale it, multiply or divide both sides by the same number: if 6 grows to 15, then 8 grows to 20. This page does both at once and can also share out an amount in that ratio.

## Reading a ratio

The colon says how much of one thing there is for each part of another. In 3 : 4 there are seven parts, three of the first kind and four of the second. So the first is ¾ of the second, but only 3⁄7, or 42.857%, of the whole. Mixing up those two is the most common mistake with ratios, which is why both lines are printed.

Order matters as well. Sand to cement 3 : 1 is a mortar; 1 : 3 is a waste of cement.

## Finding a missing number

Problems of the form 6 : 8 = 15 : x are solved by cross multiplication: x = 8 × 15 ÷ 6 = 20. Put 15 under New number to scale to. If the new number belongs to the second side, switch The new number replaces to B and the first side is worked out instead.

A picture that is 1920 pixels wide and 1080 high has the ratio 16 : 9. Ask for a height of 720 and the width comes out as 1280.

## Splitting money or a mixture

Three people put in work or money in unequal shares, or a drink is mixed 1 part to 4. Type the total under Amount to split in this ratio. Splitting 100 in the ratio 1.5 : 0.5 gives 75 and 25. For three or more parties, take one of them against all the others together, then split the rest again.

## Fractions and decimals

You can enter 1.5, 3/4 or 1 1/2. The simplest form is always whole numbers, so 3/4 : 1 1/2 becomes 1 : 2. The sum is done with exact fractions, and a value that cannot be written out in full, such as a third, is marked with ≈.

A ratio needs two amounts above zero in the same unit. Convert first if one is in metres and the other in centimetres: 1 m to 50 cm is 2 : 1 and not 1 : 50.`,
	features: [
		"Reduces a ratio of whole numbers, decimals or fractions to its simplest form",
		"Finds the missing number of a proportion for either side and shows the working",
		"Splits an amount in the given ratio",
		"Prints each side as a share of the other and as a share of the whole",
		"Marks rounded values with ≈ so you can tell them from exact ones",
	],
	howToUse: {
		name: "How to simplify, scale or split a ratio",
		steps: [
			{ name: "Enter the two sides", text: "Type First number (A) and Second number (B)." },
			{ name: "Scale it", text: "Put the known value in New number to scale to and say whether it replaces A or B." },
			{ name: "Split an amount", text: "Fill in Amount to split in this ratio if you need shares. It is optional." },
			{ name: "Read the lines", text: "Simplest form comes first, then the shares, the scaled pair and the working." },
		],
	},
	faqs: [
		{ question: "What is 6:8 in simplest form?", answer: "3 : 4. Both numbers are divided by 2." },
		{ question: "How do I turn a ratio into percentages?", answer: "Divide each side by the sum of both. For 3 : 4 that is 3⁄7 and 4⁄7, or 42.86% and 57.14%." },
		{ question: "Can a ratio have decimals?", answer: "Yes, but whole numbers are easier to read. 1.5 : 0.5 is the same as 3 : 1." },
		{ question: "Is 3:4 the same as 4:3?", answer: "No. Swapping the sides swaps the quantities. As screen shapes, 4 : 3 is wide and 3 : 4 is tall." },
		{ question: "How do I split something three ways?", answer: "For 2 : 3 : 5, split the total 2 : 8 first and then divide the second share 3 : 5." },
	],
	seoDescription: "Simplify a ratio, find the missing number of a proportion, or split an amount in a ratio. Takes decimals and fractions, and shows the working.",
};
