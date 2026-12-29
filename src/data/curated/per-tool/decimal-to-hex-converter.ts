import type { ManualToolContent } from "../../tool-manual-content";

// HRESULT value: Microsoft Learn, Common HRESULT Values (E_ACCESSDENIED 0x80070005).
export const content: ManualToolContent = {
	whatItIs: `Decimal 255 is FF in hexadecimal, 1000 is 3E8 and 2024 is 7E8. Type a number, or a list of them, and copy the result.

## Remainders of 16

Divide by 16, note the remainder, and repeat with the quotient until it is 0. For 500 that is 31 remainder 4, then 1 remainder 15, then 0 remainder 1. Remainders above 9 become letters, so 15 is F. From the last remainder to the first you read 1F4. The page prints these lines for your own number.

## Two digits for bytes and colours

The number 10 is A. A colour or a byte needs two digits, 0A. Choose 8 bits under Fixed size and every value is filled up: 30 144 255 gives 1E 90 FF, and with the delimiter None you get 1E90FF, ready to stand behind a #. For 16, 32 and 64 bits the results have 4, 8 and 16 digits.

## The negative error code

Task Scheduler, scripts and databases often log a Windows error as a negative decimal such as -2147024891. Search engines and Microsoft's documentation list it in hex. Enter the number with a fixed size of 32 bits: the answer is 80070005, "access denied". Without the fixed size you would get -7FF8FFFB, which is correct arithmetic but finds nothing.

## Notation

Results are in capitals and have no prefix, because languages differ: 0x1F4 in C, Python and JavaScript, &H1F4 in Visual Basic, 1F4h in assembly. Hex digits have no thousands separator. On the input side 1,000,000 is understood as one million.`,
	features: [
		"Whole numbers of any length, one or many",
		"Fixed width of 2, 4, 8 or 16 hex digits",
		"Negative numbers as two's complement or with a minus sign",
		"Division table with quotients and remainders",
		"Joined output for colour codes with the delimiter None",
	],
	howToUse: {
		name: "How to convert decimal to hexadecimal",
		steps: [
			{ name: "Enter the numbers", text: "Fill Decimal Numbers with one value or a list." },
			{ name: "Set the width", text: "Pick 8 bits for bytes and colours, 32 bits for error codes, or leave it on No." },
			{ name: "Set the separator", text: "Choose Space, Comma, Newline or None under Output delimiter." },
			{ name: "Copy", text: "Press Copy above Hexadecimal Values." },
		],
	},
	faqs: [
		{ question: "What is 16 in hex?", answer: "10. After F the count moves to the next place, as it does after 9 in decimal." },
		{ question: "Is RGB 255 128 42 to hex possible?", answer: "Yes. With 8 bits and no separator it is FF802A." },
		{ question: "What does Excel offer?", answer: "DEC2HEX(500) gives 1F4. It takes a second argument for the number of digits, and it stops at 549,755,813,887." },
		{ question: "How large can a byte, a word and a 32-bit number be?", answer: "FF, FFFF and FFFFFFFF, or 255, 65,535 and 4,294,967,295." },
		{ question: "Can it convert 12.5?", answer: "This page takes whole numbers. The Number Base Converter also writes fractions, and 12.5 is C.8 there." },
	],
	seoDescription: "Convert decimal to hex with leading zeros for bytes and colours. Turns negative Windows error codes into their 32-bit hex form and shows each division.",
};
