import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Every hex digit is four bits, so 0xDF is 11011111: D is 1101 and F is 1111. Paste one value or many, and the bits come out in groups of eight.

## Reading flags

Most people open a hex value because single bits in it mean something. Take a status byte of 0x2A. In binary it is 00101010. Count from the right, starting at 0, and bits 1, 3 and 5 are set. In hexadecimal you cannot see that, and in decimal, 42, you cannot either.

For a mask, compare two values under each other. Set Output delimiter to Newline, enter 2A and 0F, and the bits line up in columns.

## How the output is arranged

- Two hex digits make one group of eight bits.
- An odd digit gets a zero in front. 1F4 becomes 00000001 11110100, the two bytes a computer would store.
- With Comma or Newline, the bytes of one number stay together and the separator stands between numbers.
- None writes all bits in one row.

A single F is therefore 00001111. If your exercise asks for 1111, the zeros in front can be dropped. The value is the same.

## Signs and letters

There is no minus sign in this direction. Hex values from a debugger already hold the sign in their first bit: FB is 11111011, which means -5 in a signed byte. The binary to decimal converter shows that when you choose 8 bits.

The letter O in place of a zero looks right and is wrong. The page refuses every letter after F and names the group it is in.`,
	features: [
		"Four bits per digit, shown digit by digit in Step by step",
		"Whole bytes with leading zeros, ready for a register or a mask",
		"Accepts 0x, # and h, spaces, commas and lines",
		"Values longer than 64 bits",
		"One value per line for comparing masks",
	],
	howToUse: {
		name: "How to convert hex to binary",
		steps: [
			{ name: "Enter hex digits", text: "Type them into Hexadecimal Bytes, for example FF AA or 0x2A." },
			{ name: "Arrange the bits", text: "Use Output delimiter to put values on separate lines or in one row." },
			{ name: "Copy", text: "Take the bits from Binary Bytes with Copy or Download." },
		],
	},
	faqs: [
		{ question: "What is 0xDF in binary?", answer: "11011111. In decimal it is 223." },
		{ question: "What is FF in binary?", answer: "11111111, eight ones, the largest value of a byte." },
		{ question: "How many bits is a 32-digit hex key?", answer: "128, since 32 × 4 = 128. A 64-digit key has 256 bits." },
		{ question: "Does DEADBEEF become one number or four bytes?", answer: "Both at once: 11011110 10101101 10111110 11101111 is one 32-bit number, written in bytes." },
		{ question: "Can I do it in my head?", answer: "Yes, after learning a few anchors: 8 is 1000, C is 1100 and F is 1111. The others are one or two steps away from these." },
	],
	seoDescription: "Convert hex to binary, four bits per digit, in groups of eight. See which bits of a mask or register are set, with 0x, lists and long values accepted.",
};
