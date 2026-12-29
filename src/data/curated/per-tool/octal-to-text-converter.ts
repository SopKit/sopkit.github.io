import type { ManualToolContent } from "../../tool-manual-content";

// Git: core.quotePath in git-config(1). Three-digit limit: POSIX printf.
export const content: ManualToolContent = {
	whatItIs: `Octal codes for text turn up in terminals more than anywhere else. This page reads plain lists such as 110 151 (Hi) and the backslash form \\110\\151, and it can decode a whole line in which only some characters are escaped.

## Garbled file names in Git

Git prints a file named docs/é.txt as "docs/\\303\\251.txt". The two codes are the UTF-8 bytes of é. Paste the line as it is, and the letters between the codes stay in place while the escapes become é. A Hindi or Chinese file name is a long chain of these codes, three for each letter, and is decoded the same way.

To stop Git from doing this, run git config core.quotePath false.

## How three digits make a byte

A byte has eight bits and goes from 000 to 377. Each octal digit stands for three bits, so 101 is 01 000 001, or 65, the letter A. Capital letters run from 101 to 132, small ones from 141 to 172, digits from 060 to 071. 040 is a space and 012 a new line.

## Things to check

- A code above 377 is refused, because it is more than one byte.
- A digit 8 or 9 means the list is decimal. Use the ASCII to text converter for it.
- Digits without any separator, such as 110151, are cut into threes. The leading zero of 040 must be there.
- � in the result means the bytes are not valid UTF-8, often because the first or last code of a letter was not copied.

Escapes such as \\n and \\t are not translated. Only octal codes are.`,
	features: [
		"Decodes octal lists, unbroken triples and \\303\\251 escapes",
		"Leaves ordinary letters between escapes untouched",
		"Joins several bytes into one letter for é, Hindi, Chinese and emoji",
		"Rejects 8, 9 and values above 377 with a reason",
		"Shows each character with its code point and bytes",
	],
	howToUse: {
		name: "How to decode octal codes",
		steps: [
			{ name: "Paste the codes or the terminal line", text: "Put it into Octal Codes." },
			{ name: "Read Plain Text", text: "The decoded text appears on the right, or below on a phone." },
			{ name: "Copy", text: "Press Copy to use the name or message elsewhere." },
		],
	},
	faqs: [
		{ question: "Why does Git show numbers in my file names?", answer: "It quotes every byte above 127 as an octal code unless core.quotePath is false. The file name itself is not damaged." },
		{ question: "What does \\033 mean?", answer: "It is the Escape character, 27 in decimal. Terminal colour codes start with it. It has no visible form, so nothing shows in the result." },
		{ question: "Is 110 the letter H or n?", answer: "In octal it is H. The same digits in decimal are n, so you have to know which base the list uses." },
		{ question: "Can it read octal numbers such as 755?", answer: "Not as numbers: 755 is larger than one byte. Use the octal to decimal converter." },
	],
	seoDescription: "Decode octal codes to text, including \\303\\251 escapes in Git file names. Reads lists, triples and mixed lines, and joins UTF-8 bytes into letters.",
};
