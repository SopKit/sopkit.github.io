import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against RFC 20 (ASCII codes) and RFC 3629 (UTF-8 byte layout).
export const content: ManualToolContent = {
	whatItIs: `Type a word and see it as the 0s and 1s a computer stores. Hi is 01001000 01101001. The same bytes appear in hexadecimal, octal and decimal beside it, and the Binary to text tab turns any of the four back into words.

## Doing one letter by hand

Take H. Its number in the ASCII table is 72. Write 72 as a sum of 128, 64, 32, 16, 8, 4, 2 and 1: it is 64 + 8. Put a 1 under each number you used and a 0 under the rest, and you have 01001000. The table "Character by character" shows this result for every letter you type, so you can check homework or a puzzle one step at a time.

Going back works the same way. 01101001 has a 1 under 64, 32, 8 and 1, which add up to 105, the letter i.

## Letters that take more than one group

English letters, digits and common signs are one byte, eight bits, each. Everything else needs more. é is two bytes, 11000011 10101001, a Hindi letter is three, and 👋 is four: 11110000 10011111 10010001 10001011. This is UTF-8, the encoding that websites and phones use.

Many simple converters skip this step and write é as the single group 11101001, or give a group longer than eight digits for an emoji. Text encoded that way does not come back as the same text in other programs.

## Reading binary someone sent you

Paste it with or without spaces. Digits in one long row are cut into groups of eight, and if the count does not divide by eight the message says a digit is missing or extra. That is the most common reason why a copied code does not open. Commas, line breaks and 0b in front are fine too.

If the result shows � signs, the bytes are not valid UTF-8. The code may be cut in the middle of a letter, or it may be octal or hexadecimal and not binary. Try another base under "The code is in".

## Spaces, commas or nothing

Between bytes sets what separates the groups in the output. Choose New line for a column you can print, or Nothing for one long row. Decimal always keeps its spaces, because 72105 could be read in several ways.`,
	features: [
		"Text to binary, hexadecimal, octal and decimal at once",
		"Reads all four back to text, with or without spaces",
		"Correct UTF-8 for accents, Hindi, Chinese and emoji",
		"Table with the bytes of each character",
		"Says when a digit is missing or a digit does not belong to the chosen base",
		"Separates bytes with a space, comma, new line or nothing",
	],
	howToUse: {
		name: "How to convert text to binary and back",
		steps: [
			{ name: "Type your text", text: "On the Text to binary tab, write into Your text. All four versions update with every key." },
			{ name: "Set the separator", text: "Choose what stands Between bytes, then press Copy on the version you need." },
			{ name: "Read a code", text: "Open Binary to text, set The code is in, and paste the digits into Code to read." },
		],
	},
	faqs: [
		{ question: "How do you write hello in binary?", answer: "01101000 01100101 01101100 01101100 01101111. A capital H would start with 01001000 instead." },
		{ question: "Why does each letter have eight digits?", answer: "Computers store text in bytes, and a byte is eight bits. The leading zero belongs to the letter and must stay." },
		{ question: "Is this the same as converting the number 5 to binary?", answer: "No. Here 5 is a character with code 53, so it becomes 00110101. The number five is 101. Use the Decimal to Binary Converter for numbers." },
		{ question: "Is binary a secret code?", answer: "No. Everyone can read it with a table or a page like this one. It is fine for a puzzle or a birthday card, not for a secret." },
		{ question: "What is a space in binary?", answer: "00100000, which is 32 in decimal and 20 in hexadecimal." },
	],
	seoDescription: "Turn text into binary, hex, octal and decimal and back again. Uses UTF-8, so accents and emoji work, and shows the bytes of each letter.",
};
