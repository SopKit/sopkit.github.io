import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a decimal number to see its binary form. 13 is 1101 and 1000 is 1111101000. The table Step by step lists each division by two, which is the method most courses teach.

## Division by two

Take 13. 13 ÷ 2 is 6, remainder 1. 6 ÷ 2 is 3, remainder 0. 3 ÷ 2 is 1, remainder 1. 1 ÷ 2 is 0, remainder 1. Now read the remainders from the last to the first: 1101. The most frequent mistake is reading them from the top, which gives 1011, and that is 11.

A faster way for small numbers is subtraction. 13 contains 8, leaving 5, which contains 4, leaving 1. So there is a one for 8, for 4 and for 1, and a zero for 2.

## IP addresses and subnet masks

Set Fixed size to 8 bits and enter the four parts of an address with spaces: 192 168 1 10 gives 11000000 10101000 00000001 00001010. Without a fixed size the 1 would be a single digit and the parts would not line up. A mask ending in 192 is 11000000, two bits for the network and six for hosts. Dots between the parts are not accepted, because a dot is read as a decimal point.

## Negative numbers

-13 is written as -1101 at first. A computer has no minus sign, so with a fixed size of 8 bits you get 11110011 instead. The step list explains it: 256 - 13 = 243, and 243 is what is converted. A number that needs more room gives a message with the allowed range, for example -128 to 255 for 8 bits.

## Commas in the input

1,024 is read as one number, since nobody writes 024 in a list. 128,255 could be one number or two, so it becomes two and a note says so.`,
	features: [
		"Every division with its remainder, for numbers up to 32 bits",
		"8, 16, 32 or 64-bit output with leading zeros",
		"Two's complement for negative numbers",
		"Lists of numbers separated by spaces, commas or lines",
		"Whole numbers of any size without rounding",
		"Clear message when a number does not fit the chosen size",
	],
	howToUse: {
		name: "How to convert a decimal number to binary",
		steps: [
			{ name: "Type the number", text: "Enter it in Decimal Numbers. A list is fine." },
			{ name: "Choose a size if you need one", text: "Fixed size adds leading zeros up to 8, 16, 32 or 64 bits." },
			{ name: "Follow the divisions", text: "The table shows the first number. Read its last column from the bottom up." },
			{ name: "Copy the bits", text: "Press Copy. Swap checks the result in the other direction." },
		],
	},
	faqs: [
		{ question: "What is 100 in binary?", answer: "1100100, which is 64 + 32 + 4." },
		{ question: "How many bits does a number need?", answer: "Count the digits of the result. 255 needs 8, 256 needs 9 and 1,000,000 needs 20." },
		{ question: "Can it convert 0.5 or 10.75?", answer: "No, only whole numbers. The Number Base Converter writes 10.75 as 1010.11." },
		{ question: "Why does 5 have three digits here and eight elsewhere?", answer: "101 and 00000101 are the same number. The zeros only show the size of the memory cell." },
		{ question: "Is this how the letter A becomes binary?", answer: "Only after A has been turned into its code, 65. The text to binary converter does both steps." },
	],
	seoDescription: "Convert decimal to binary with every division and remainder shown. Leading zeros for 8 to 64 bits, two's complement for negatives, IP address parts.",
};
