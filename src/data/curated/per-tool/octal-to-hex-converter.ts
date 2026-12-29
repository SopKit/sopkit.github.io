import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Octal and hexadecimal are both short forms of binary, so the way from one to the other leads through the bits. Octal 377 is 011 111 111, regrouped in fours that is 1111 1111, and the answer is FF.

## The regrouping in detail

Take octal 1750. Three bits per digit give 001 111 101 000. Push them together and cut again from the right, now in fours: 0011 1110 1000. That reads 3, E, 8. In decimal both are 1000. The steps under the result show the same two rows of bits for the number you enter.

You cannot convert digit by digit. 7 on its own is 7 in both systems, but 17 octal is F in hex, because the groups have different lengths and overlap.

## Escape characters

A frequent practical case is one character with two spellings. Terminal colours start with the Escape character, written \\033 in C and Bash and \\x1b in Python and JavaScript. Enter 33 and you see that they are the same: 1B. The null character \\000 is 00, and \\177, the delete character, is 7F.

## Old machines and manuals

The PDP-11 and other minicomputers were documented in octal. A 16-bit word there has six digits, up to 177777, which is FFFF. When you compare such a listing with a modern hex dump, watch the byte order. Bytes within a word may be swapped, and no base conversion can repair that.

Values are treated as plain numbers. Leading zeros are dropped, so 012 becomes A and not 0A.`,
	features: [
		"Shows both groupings of the bits, in threes and in fours",
		"Converts lists of octal values",
		"Accepts 0o in front and leading zeros",
		"Capital hex digits, separated the way you choose",
		"Stays exact for words of 64 bits and beyond",
	],
	howToUse: {
		name: "How to convert octal to hex",
		steps: [
			{ name: "Type the octal number", text: "Use Octal Values. Leave out the backslash of an escape code." },
			{ name: "Look at the two groupings", text: "Step by step lists three bits for each digit, and the line below shows them in fours." },
			{ name: "Copy the hex value", text: "Press Copy. Swap converts hex back to octal." },
		],
	},
	faqs: [
		{ question: "What is \\033 in hex?", answer: "1B, the Escape character. It is 27 in decimal." },
		{ question: "What is octal 777 in hex?", answer: "1FF. Nine bits need three hex digits, the first of which holds a single bit." },
		{ question: "Is it easier to go through decimal?", answer: "Not by hand. You would multiply by powers of 8 and then divide by 16. With bits you only regroup." },
		{ question: "Why is there no option for negative numbers?", answer: "Both sides describe the same bits, so a two's complement number needs no special treatment. A minus sign in front is kept as it is." },
	],
	seoDescription: "Convert octal to hexadecimal and see the bits regrouped from threes into fours. Works for lists, escape codes such as \\033 and 16-bit words like 177777.",
};
