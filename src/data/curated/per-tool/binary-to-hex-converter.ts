import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Four binary digits are exactly one hexadecimal digit. 1111 is F, so 11111111 is FF, and any binary number can be rewritten without arithmetic.

## Cut from the right

Take 111110100. Start at the right end and cut off groups of four: 1 1111 0100. The first group is short, so fill it up with zeros: 0001. Now read each group as a number from 0 to 15 and write its digit. 0001 is 1, 1111 is F, 0100 is 4. The result is 1F4. Starting at the left is the classic error. It would give 1111 1010 0, which is something else.

The table in the tool shows each group with the values it is made of, such as 8 + 4 + 2 + 1 for F.

## Leading zeros stay

00001111 becomes 0F here and not F. The length of the input decides: eight bits give two hex digits, sixteen give four. For bytes and memory dumps this is what you want. If you need the bare number, leave the zeros out.

## Bytes in a row

Each group you separate with a space is converted by itself, so 11111111 10101010 gives FF AA. Choose None under Output delimiter for FFAA. Bits without spaces are one long number, and 1111111110101010 also gives FFAA. The two only differ when the bits are not a multiple of eight.

## The sixteen groups

- 0000 to 0011 are 0, 1, 2, 3
- 0100 to 0111 are 4, 5, 6, 7
- 1000 to 1011 are 8, 9, A, B
- 1100 to 1111 are C, D, E, F

Two's complement is not an option on this page because it would change nothing. The bits 11111011 are FB whether a program reads them as 251 or as -5.`,
	features: [
		"Groups of four with their value and hex digit, for the first number",
		"Keeps leading zeros, so eight bits always give two digits",
		"One value or a list of bytes",
		"Accepts 0b in front, underscores and commas",
		"No limit from number size: 64 bits and more stay exact",
	],
	howToUse: {
		name: "How to convert binary to hex",
		steps: [
			{ name: "Paste the bits", text: "Put them into Binary Numbers. For bytes, leave a space after every eight." },
			{ name: "Read the hex digits", text: "They stand in Hexadecimal Bytes as soon as you type." },
			{ name: "Check a group", text: "Look at Step by step to see how each group of four was read." },
		],
	},
	faqs: [
		{ question: "What is 1010 in hex?", answer: "A, which is ten." },
		{ question: "Why is hexadecimal used for binary data?", answer: "It is four times shorter, and each digit still maps to fixed bits. In decimal, changing one bit can change every digit." },
		{ question: "What happens with 5 bits, such as 11010?", answer: "The page fills up the first group: 0001 1010, which is 1A." },
		{ question: "Can I convert a binary message to hex?", answer: "Yes, bytes of text give the hex of the same bytes. 01001000 01101001 becomes 48 69, which is Hi." },
	],
	seoDescription: "Convert binary to hexadecimal by groups of four bits, with each group explained. Leading zeros are kept, so every 8 bits give two hex digits.",
};
