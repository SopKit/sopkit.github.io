import type { ManualToolContent } from "../../tool-manual-content";

// HRESULT value: Microsoft Learn, Common HRESULT Values (E_ACCESSDENIED 0x80070005).
export const content: ManualToolContent = {
	whatItIs: `Hexadecimal 1F4 is 500 in decimal. Enter one hex number or a list, with or without 0x, # or a final h, and the decimal values appear beside it.

## Working it out

The letters A to F are the digits for 10 to 15, and each place is worth 16 times the one to its right. For 1F4:

- 1 × 256 = 256
- F × 16 = 15 × 16 = 240
- 4 × 1 = 4

256 + 240 + 4 = 500. The tool prints this list for the first number you enter.

## Colour codes

A web colour is three numbers and not one. #1E90FF as a whole is 2003199, which helps nobody. Put spaces in, 1E 90 FF, and you get 30 144 255, the red, green and blue values.

## Error codes and signed numbers

Windows reports the error "access denied" as 0x80070005 in one place and as -2147024891 in another. It is the same 32-bit value. Set Fixed size (two's complement) to 32 bits to get the negative form. Without it, the answer is 2147942405. The size matters: FFFF is -1 in 16 bits, but 65535 in 32 bits.

## Long values

Addresses and IDs with 16 hex digits do not fit into the numbers of JavaScript or Excel, which are exact only up to 2^53. This page calculates with whole numbers of any length. FFFFFFFFFFFFFFFF is 18446744073709551615, down to the last digit.

A UUID or a hash is hexadecimal too. It can be converted once the hyphens are gone, but its decimal value has no use of its own.`,
	features: [
		"Reads 1F4, 0x1F4, #1F4 and 1F4h, in capitals or small letters",
		"Product of each digit and its power of 16, added up",
		"Signed reading for 8, 16, 32 and 64 bits",
		"Splits a colour into its three values when you add spaces",
		"Exact for 64-bit addresses and longer",
	],
	howToUse: {
		name: "How to convert hex to decimal",
		steps: [
			{ name: "Enter the hex value", text: "Type into Hexadecimal Values. Spaces, commas and line breaks separate values." },
			{ name: "Decide about the sign", text: "For error codes and memory values that can be negative, choose the number of bits under Fixed size." },
			{ name: "Copy the decimal number", text: "Copy takes the whole list, with the separator set under Output delimiter." },
		],
	},
	faqs: [
		{ question: "What is FF in decimal?", answer: "255, from 15 × 16 + 15." },
		{ question: "What is 0x10?", answer: "16. The 0x only says that hexadecimal digits follow." },
		{ question: "What is the letter G worth?", answer: "Nothing. Hexadecimal ends at F, and the page names any other letter as a mistake." },
		{ question: "Why does my program show a negative number for FFFFFF9C?", answer: "It stores the value as a signed 32-bit integer, and then FFFFFF9C is -100. Choose 32 bits here to see it." },
		{ question: "Does DEAD BEEF count as one number?", answer: "As typed, it is two: 57005 and 48879. Turn on One number on each line and it becomes 3735928559." },
	],
	seoDescription: "Convert hex to decimal with the working shown. Reads 0x, # and h notation, splits colour codes, and gives signed values for 8 to 64-bit numbers.",
};
