import type { ManualToolContent } from "../../tool-manual-content";

// Code values checked against RFC 20 and the Unicode Basic Latin chart.
export const content: ManualToolContent = {
	whatItIs: `Type a word and get the number of every character. Hi, in ASCII is 72 105 44: H is 72, i is 105 and the comma is 44. Spaces and line breaks have numbers as well, 32 and 10, so they are part of the result.

The table at the bottom of the tool gives the same characters in hexadecimal, binary and octal. For Hi that is 48 69, 01001000 01101001 and 110 151.

## Capitals, small letters and digits

- A to Z are 65 to 90, a to z are 97 to 122. The same letter in small is always 32 higher.
- The digits 0 to 9 are 48 to 57. The character 5 therefore has the number 53, not 5.
- The space, 32, is the first printable character and ~, 126, is the last.

Programmers use these gaps for quick tests, such as code minus 48 to turn a digit into its value.

## Characters above 127

ASCII has 128 characters and nothing for é, ₹ or 😀. The tool does not hide that. Type Zoë and a note names ë as not in ASCII, and you choose what you want instead:

- Unicode code points gives one number for each character: 90 111 235. It is what ord() in Python and codePointAt() in JavaScript return.
- UTF-8 bytes gives the numbers a file contains: 90 111 195 171, with two for ë.

Lists of "extended ASCII" from 128 to 255 are old code pages. They disagree with each other, so they are not offered here.

## Separators

Space, comma and new line give lists you can paste into code or a spreadsheet. None joins the digits. Codes have two or three digits, so 72105 can no longer be cut safely, and a note says so. Choose None only if a puzzle asks for it.`,
	features: [
		"Decimal code of every character, spaces and line breaks included",
		"Names the characters that ASCII does not have",
		"Unicode code points or UTF-8 bytes for everything above 127",
		"Hex, binary and octal of the first 24 characters in a table",
		"List with spaces, commas or one code on each line",
		"Swap reads a list of codes back to text",
	],
	howToUse: {
		name: "How to find the ASCII codes of a text",
		steps: [
			{ name: "Enter the text", text: "Type or paste into Plain Text. The codes appear beside it." },
			{ name: "Pick a separator", text: "Set Output delimiter to Space, Comma, Newline or None." },
			{ name: "Decide about accents and emoji", text: "Set Codes are to Unicode code points or to UTF-8 bytes. For plain English both give the same list." },
			{ name: "Copy", text: "Press Copy, or Download for a text file." },
		],
	},
	faqs: [
		{ question: "What is the ASCII value of A?", answer: "65. Small a is 97." },
		{ question: "Is text to decimal the same thing?", answer: "Yes. ASCII codes are usually written in decimal, so both names stand for the same list of numbers." },
		{ question: "What is the ASCII code of a space, a tab and Enter?", answer: "A space is 32 and a tab is 9. Enter is 10 here. Windows files store it as the pair 13 and 10." },
		{ question: "Why does an emoji have such a large number?", answer: "It is a Unicode code point, and emoji sit far above the first 128. 😀 is 128512. Some emoji, such as flags, consist of several code points and give several numbers." },
		{ question: "How do I do this in Excel?", answer: "CODE(A1) gives the number of the first character only. UNICODE(A1) does the same for characters outside ASCII." },
		{ question: "Can I draw big letters out of characters here?", answer: "No. That is ASCII art, which has its own generator on this site." },
	],
	seoDescription: "See the ASCII code of every character in a text, in decimal with hex, binary and octal beside it. Characters above 127 are named and get Unicode numbers.",
};
