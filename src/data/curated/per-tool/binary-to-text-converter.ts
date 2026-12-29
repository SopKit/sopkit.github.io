import type { ManualToolContent } from "../../tool-manual-content";

// UTF-8 layout checked against RFC 3629, ASCII codes against RFC 20.
export const content: ManualToolContent = {
	whatItIs: `Paste zeros and ones and read the message. 01011001 01100101 01110011 00100001 says Yes! The bits can stand in groups of eight, be separated by commas or line breaks, or run together in one long row.

## What happens to the bits

Every eight bits are one byte, and in ASCII one byte is one character. 01011001 is 64 + 16 + 8 + 1 = 89, and 89 is a capital Y. The table under the result lists each character with its code point and its bytes in hexadecimal, binary and octal, so you can follow a puzzle letter by letter.

A quick way to recognise ASCII text by eye: the first bit of every group is 0. Groups that start with 010 are capital letters, 011 small letters, and 0011 a digit. 00100000 is a space.

## Bytes that start with 1

ASCII stops at 127, or 01111111. A group that starts with 1 is part of a longer character in UTF-8, the encoding of web pages and phones. 11000011 10101001 is one letter, é. Hindi letters take three groups and emoji take four. All of them are decoded here.

If � appears, those bytes are not valid UTF-8. Text from an old Windows program may store é as the single byte 11101001, which UTF-8 does not allow. The other usual reason is a group that got lost while copying.

## When the bits do not fit

A long row is cut into groups of eight from the left. With 15 bits that is impossible, so the page tells you that a digit is missing or extra, and does not guess. Short groups are accepted when they are separated: 1001000 is read as 72, the letter H, because the leading zero adds nothing.

Two cases need another tool. If the message is a number, for example 1100100 for 100, use the binary to decimal converter. Groups of five bits are often Baudot or Bacon's cipher, and those are different alphabets.`,
	features: [
		"Reads groups of eight, comma lists, line breaks and one unbroken row",
		"Decodes ASCII and UTF-8, so é, Hindi and emoji come out right",
		"Table with the code point and the bytes of each character",
		"Says how many digits there are when a bit is missing",
		"Marks bytes that are not valid UTF-8",
		"Swap turns the page around and writes your text as bits",
	],
	howToUse: {
		name: "How to decode binary to text",
		steps: [
			{ name: "Paste the bits", text: "Put them into Binary Bytes. Spaces are optional." },
			{ name: "Read the text", text: "Plain Text fills in as you type. A message below it explains anything that could not be read." },
			{ name: "Check single letters", text: "Use the Character breakdown table to see which bits belong to which letter." },
			{ name: "Reply in binary", text: "Press Swap, then type your answer." },
		],
	},
	faqs: [
		{ question: "Is binary to ASCII the same as binary to text?", answer: "For English letters, digits and common signs, yes. ASCII has 128 characters, and UTF-8 gives them the same bits. Everything beyond that is text but not ASCII." },
		{ question: "What does 01101000 01101001 mean?", answer: "It is hi in small letters: 104 and 105 in decimal." },
		{ question: "Can I leave out the spaces?", answer: "Yes, as long as every character has its full eight bits. Without spaces a missing leading zero would shift everything after it." },
		{ question: "Why do I get strange signs and no words?", answer: "The bits may not be text. Numbers, pictures and compressed or encrypted data also consist of bytes, and most of their bytes are not letters." },
		{ question: "How do I read seven-bit ASCII?", answer: "Separate the groups with spaces. 1001000 1101001 gives Hi. An unbroken row of seven-bit codes cannot be read here." },
	],
	seoDescription: "Decode binary to readable text. Paste 8-bit groups or one long row. ASCII, accents, Hindi and emoji work, and a missing bit is reported.",
};
