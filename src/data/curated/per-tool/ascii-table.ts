import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against RFC 20 (ASCII, control character names) and the
// Unicode Basic Latin chart.
export const content: ManualToolContent = {
	whatItIs: `The ASCII table lists 128 characters and their numbers, 0 to 127. Capital A is 65, small a is 97, the digit 0 is 48 and a space is 32. The table above gives each one in decimal, hexadecimal, octal and binary, with its name, its HTML code and, for the control codes, the escape sequence and Ctrl key.

Search works with whatever you have. A finds the letter, 0x41 or 01000001 finds it by code, \\n and ^C find control characters, and a word such as tilde or escape finds it by name.

## Patterns worth remembering

- Capital letters are 65 to 90 and small letters 97 to 122, exactly 32 apart. In binary that is one bit: A is 01000001 and a is 01100001.
- Digits are 48 to 57, so subtracting 48 from the code gives the number. In hexadecimal they are 30 to 39, which makes the last digit easy to read.
- Ctrl with a letter sends the letter's code minus 64. Ctrl+C is 67 - 64 = 3, Ctrl+I is 9, the same as Tab.
- Sorted by code, all capitals come before all small letters. That is why Zebra comes before apple in a simple sort.

## The first 32 and the last one

Codes 0 to 31 and 127 print nothing. They were commands for teleprinters, and a few still work hard: 9 is Tab, 10 is Line Feed, 13 is Carriage Return, 27 is Escape, 0 ends a string in C. Windows text files end a line with 13 and 10, Linux and macOS with 10 alone.

HTML has no use for most of them, so the table says none in that column.

## What about 128 to 255?

They are not ASCII, which has seven bits and stops at 127. Charts of "extended ASCII" show one of many older code pages, and they disagree: 233 is é in Windows-1252 and Θ in the old DOS page 437. Modern text uses UTF-8 instead. Its first 128 codes are the same as ASCII, and everything else takes two to four bytes, so é is C3 A9.

If you type é, € or an emoji into the search box, you get a note saying that it is not part of ASCII.`,
	features: [
		"All 128 codes with decimal, hex, octal, binary and HTML columns",
		"Names for every character, including all 33 control codes",
		"Search by character, name, escape sequence, Ctrl key or a code in any base",
		"Filter for control codes, punctuation, digits, capitals or small letters",
		"CSV copy and download of the whole table or the filtered part",
	],
	howToUse: {
		name: "How to look up an ASCII code",
		steps: [
			{ name: "Search", text: "Type a character or a code into Find a character, code or name. One digit finds both the character and the code with that number." },
			{ name: "Narrow the list", text: "Use Show to see one group, for example the control codes." },
			{ name: "Export", text: "Press Copy CSV or Download CSV to take the visible rows into a spreadsheet or program." },
		],
	},
	faqs: [
		{ question: "What is the ASCII value of A and a?", answer: "A is 65 (hex 41) and a is 97 (hex 61)." },
		{ question: "What is the ASCII code for Enter?", answer: "The Enter key usually sends 13, Carriage Return. Programs on Linux and macOS store a new line as 10, Line Feed." },
		{ question: "Is the character 0 the same as the number 0?", answer: "No. The character 0 has code 48. Code 0 is NUL, an invisible control character." },
		{ question: "How many printable characters are there?", answer: "95, from the space at 32 to the tilde at 126. The other 33 are control codes." },
		{ question: "How do I type a character by its code?", answer: "On Windows, hold Alt and type the decimal number on the number pad. In HTML, write &# followed by the number and a semicolon." },
	],
	seoDescription: "ASCII table of all 128 characters with decimal, hex, octal, binary and HTML codes. Search by letter, code or name, and download it as CSV.",
};
