import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A row of numbers between 32 and 126 is very often text. Enter 72 101 108 108 111 and you get Hello. The numbers may be separated by spaces, commas, semicolons or line breaks, and HTML codes such as &#72;&#101; are read too.

## Numbers without gaps

Puzzles like to join the codes: 72101108108111. Because printable codes are either two digits from 32 to 99 or three digits from 100 to 126, such a row can be cut in only one way, and the tool does it for you. It tells you that it did. A short row is different: 8364 could be the two codes 83 and 64, but it is also the number of the euro sign, and then you get €. Add a space if you meant S@.

## Above 127

ASCII ends at 127. Larger numbers can mean two things, and Codes are decides which:

- Unicode code points: each number is one character. 233 is é and 128512 is 😀.
- UTF-8 bytes: the numbers are the contents of a file, and 195 169 together make é.

Try the other setting when the result looks like Ã© or shows �. Numbers from DOS or old Windows documents follow neither rule. In code page 437 the letter é is 130, and here 130 is an invisible control character.

## Control codes

Codes below 32 print nothing. 10 starts a new line, 13 is the carriage return before it in Windows files, 9 is a tab, and 0 marks the end of a string in C. If a dump ends in 0, take it off before you copy the text.

## Which base do you have?

This page reads decimal. If the list contains letters, as in 48 65 6C, it is hexadecimal. If no digit is above 7 and most groups have three digits, as in 110 151, it may be octal. Reading octal 110 as decimal gives n where H was meant, so a readable but senseless result is the sign to try another base.`,
	features: [
		"Reads decimal codes with any common separator",
		"Cuts joined codes such as 72101108108111 where only one reading is possible",
		"Accepts HTML codes such as &#72;",
		"Unicode code points or UTF-8 bytes for numbers above 127",
		"Refuses numbers that are no character and says why",
		"Table with hex, binary and octal for each character",
	],
	howToUse: {
		name: "How to turn ASCII codes into text",
		steps: [
			{ name: "Paste the numbers", text: "Put them into ASCII Decimal Codes." },
			{ name: "Read the result", text: "Look at Plain Text, and at the note below it if there is one." },
			{ name: "Change the meaning if needed", text: "For numbers above 127, switch Codes are between Unicode code points and UTF-8 bytes." },
		],
	},
	faqs: [
		{ question: "What does 72 101 108 108 111 spell?", answer: "Hello. H is 72, e is 101, l is 108 twice and o is 111." },
		{ question: "What does 73 32 76 79 86 69 32 89 79 85 mean?", answer: "I LOVE YOU. The two 32s are the spaces." },
		{ question: "Is decimal to text the same conversion?", answer: "Yes. A decimal code list is what most people call ASCII codes, so this page does both." },
		{ question: "Why is 300 accepted when ASCII ends at 127?", answer: "It is read as a Unicode number, which is Ĭ. A note names every character that is not ASCII. With UTF-8 bytes selected, 300 is refused because a byte ends at 255." },
		{ question: "Do leading zeros matter?", answer: "No. 072 is read as 72. Some programs write octal numbers with a leading zero, though, so check where the list comes from." },
	],
	seoDescription: "Turn ASCII codes such as 72 101 108 108 111 into text. Reads spaces, commas, HTML codes and joined digits, and handles Unicode numbers above 127.",
};
