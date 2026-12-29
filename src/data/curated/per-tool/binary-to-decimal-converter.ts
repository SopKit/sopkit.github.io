import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Enter a binary number and read it in decimal: 1101 is 13. Under the result, Step by step shows the sum behind it, so you can compare it with your own working.

## The sum, once by hand

Write the place values under the digits, starting with 1 on the right and doubling each time: 8, 4, 2, 1. For 1101 there is a 1 above 8, 4 and 1, and a 0 above 2. 8 + 4 + 1 = 13. A longer number works in the same way with 16, 32, 64 and so on.

Two shortcuts help in an exam. A row of ones is one less than the next power of two, so 11111111 is 256 - 1 = 255. And if the last digit is 1, the decimal number is odd.

## Several numbers or one?

A space separates two numbers here, so 1010 1100 gives 10 and 12. But many books print one long number in groups of four. For 1111 0000 a note points this out, and with One number on each line switched on the answer is 240.

## Negative binary numbers

11111011 is 251. In a signed 8-bit variable the same bits are -5, because there the first bit counts as -128 and not as 128. Choose 8, 16, 32 or 64 bits under Fixed size (two's complement) to read a number that way. The first bit then decides the sign, so shorter numbers such as 101 stay positive.

You can also type a minus sign in front of the digits: -101 is -5 in plain mathematics.

## What it does not read

Binary fractions such as 0.1 are refused here. The Number Base Converter takes them. The length of a whole number does not matter: 64 ones give 18446744073709551615, with every digit exact, where a spreadsheet would round.`,
	features: [
		"Shows the place value of every bit and the sum",
		"Converts a whole list in one go",
		"Reads two's complement for 8, 16, 32 and 64 bits",
		"Treats 1111 0000 as one number when you ask for it",
		"Exact at any length, with no rounding of long numbers",
		"Accepts 0b in front and b at the end",
	],
	howToUse: {
		name: "How to convert binary to decimal",
		steps: [
			{ name: "Enter the bits", text: "Type them into Binary Numbers, or press Paste." },
			{ name: "Set the reading", text: "Leave Fixed size on No for ordinary numbers. For signed values choose the size of the variable." },
			{ name: "Compare the steps", text: "Step by step explains the first number of your list, up to 32 digits." },
		],
	},
	faqs: [
		{ question: "What is 1010 in decimal?", answer: "10, because 8 + 2 = 10." },
		{ question: "What is 10 in binary to decimal?", answer: "Binary 10 is 2. The 1 stands in the place for twos and the 0 adds nothing." },
		{ question: "What is the largest number with 8 bits?", answer: "255 without a sign. In two's complement the range is -128 to 127." },
		{ question: "Do zeros at the front change the value?", answer: "No, 00001101 is 13 as well. They matter only with a fixed size, where the first of all the bits is the sign." },
		{ question: "Which Excel function does this?", answer: "BIN2DEC, but it accepts no more than 10 bits and reads a tenth bit as the sign." },
	],
	seoDescription: "Convert binary to decimal and see the sum of place values step by step. Handles lists, two's complement from 8 to 64 bits and numbers of any length.",
};
