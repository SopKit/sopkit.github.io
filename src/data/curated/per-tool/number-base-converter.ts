import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a number in decimal, hexadecimal, octal or binary, and the other three boxes fill in as you type. A fifth box takes any other base up to 36, and fractions work in all of them.

## Hex to octal without a detour through decimal

One hex digit is four bits and one octal digit is three, so binary is the bridge. Take hex 1F4:

- Write each hex digit as four bits: 0001 1111 0100.
- Cut the same bits into threes from the right: 000 111 110 100.
- Read each group: 0, 7, 6, 4. The octal number is 764.

In decimal both are 500. Type 1F4 in the hexadecimal box to check it. Octal to hex is the same walk in the other direction.

## Linux file permissions

chmod 755 is an octal number. Its binary form is 111 101 101: read, write and execute for the owner, then read and execute for the group and for everyone else. Type 755 in the octal box and turn off Space digits into groups if you want the nine bits in one piece.

## Fractions that never end

Type 0.1 in the decimal box and look at binary. It reads 0.0 and then 0011 over and over, without end. The page names the part that repeats. This is why 0.1 + 0.2 is not exactly 0.3 in most programming languages: the computer has to cut that endless pattern somewhere.

0.375 has no such problem. It is 0.011 in binary, 0.3 in octal and 0.6 in hex, all exact.

## Negative numbers and registers

A minus sign stays a minus sign in the boxes. A processor has no minus sign, so the panel In a register shows what is stored. −1 in 16 bits is FFFF, and the same bits read as unsigned are 65,535. Choose 8, 16, 32 or 64 bits. If the number is too long, the panel says how many bits it needs.

## How far it goes

Whole numbers are exact at any length up to 4,000 digits, with no rounding at 2^53 as in a spreadsheet. Fractions that go on are cut after 64 places, not rounded. Exponent notation such as 1e5 is not read, because in hex that is a number of its own: 485.`,
	features: [
		"Decimal, hex, octal and binary side by side, each one editable",
		"One more box for any base from 3 to 36, such as base 12 or base 36",
		"Fractions in every base, with the repeating digits named",
		"Exact whole numbers up to 4,000 digits",
		"Two's complement view for 8, 16, 32 and 64 bits",
		"Accepts 0x, 0o and 0b prefixes and spaces between digits",
	],
	howToUse: {
		name: "How to convert between number bases",
		steps: [
			{ name: "Type in the box that matches your number", text: "For example, put 2F in Hexadecimal (base 16). The rest update at once." },
			{ name: "Pick an extra base if you need one", text: "Another base sets the fifth box, which also lists the digits that base allows." },
			{ name: "Copy a result", text: "Each box has its own Copy button. It copies the digits without the spaces." },
			{ name: "Check the bits", text: "Under In a register, set Width to see how the number is stored in 8 to 64 bits." },
		],
	},
	faqs: [
		{ question: "How do I convert hex to octal?", answer: "Write each hex digit as four bits, regroup the bits in threes from the right, and read each group as one octal digit. Hex 2F becomes 0010 1111, then 101 111, which is octal 57." },
		{ question: "What is FF in decimal and binary?", answer: "255 in decimal and 1111 1111 in binary. It is the largest value one byte can hold." },
		{ question: "Why do bases stop at 36?", answer: "Ten digits and 26 letters make 36 symbols. Base 64 is an encoding with its own alphabet and is not covered here." },
		{ question: "Does it convert text to binary?", answer: "No. It converts numbers. Letters have to be turned into character codes first, which a text to binary tool does." },
		{ question: "Can it show the bits of a decimal fraction as a float?", answer: "No. It shows the exact binary expansion of the number. IEEE 754 formats store a sign, an exponent and a rounded fraction, and that layout is not shown." },
		{ question: "Is upper or lower case important in hex?", answer: "No. 1f4 and 1F4 are read the same way. Results are written in capitals." },
	],
	seoDescription: "Convert hex to octal, binary to decimal and any base from 2 to 36. Handles fractions, minus signs, very long numbers and 8 to 64-bit two's complement.",
};
