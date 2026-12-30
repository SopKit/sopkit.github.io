import type { ManualToolContent } from "../../tool-manual-content";

// Written from BaseConverter.tsx (text-to-hex) and src/lib/text/base-convert.ts. Results were read from the running page.
// Source: RFC 3629 section 3 (UTF-8)
export const content: ManualToolContent = {
	whatItIs: `Type a string and get its bytes as hexadecimal numbers. "SopKit" gives 53 6F 70 4B 69 74: six letters, six bytes, two hex digits each.

## Letters outside English take more bytes

The conversion uses UTF-8, the encoding of nearly all web pages, JSON files and source code. For the text "Hi é ₹ 👋" the result is

48 69 20 C3 A9 20 E2 82 B9 20 F0 9F 91 8B

That is 8 characters but 14 bytes. H and i need one byte each, é needs two (C3 A9), the rupee sign three (E2 82 B9) and the hand four (F0 9F 91 8B). A space is a byte as well: 20.

The table under the result shows this for the first 24 characters, with the code point and the bytes in binary and octal next to them. It is the quickest way to see why two strings that look alike are not equal. A normal space is 20, a non-breaking space from a web page is C2 A0, and a zero-width space is E2 80 8B.

## Bytes or code point?

People mean two different things when they ask for the hex value of a letter. The code point of é is U+00E9, and in UTF-8 it is stored as C3 A9. This page writes the bytes. If your documentation says E9, it means the code point or an old Windows encoding. For letters from A to z, digits and common signs, both are the same number.

## Choosing the separator

- Space is easy to read and what most hex viewers show
- None gives one string, 486920C3A9, for hash tools, database literals such as X'4869', or a command line
- Comma is close to a list in source code. For C or Java, add 0x in front of each value yourself
- Newline puts each byte on its own line, which helps when you compare two texts with a diff tool

## Colour codes and other numbers

A web colour such as #1E90FF is a number in base 16 and not a text. If you type 255 here, you get 32 35 35, the bytes of the three digits. To turn the number 255 into FF, use the decimal to hex converter.`,
	features: [
		"UTF-8 bytes for any language, sign or emoji",
		"Space, comma, new line or nothing between the bytes",
		"A table that gives each character its code point and its bytes in hex, binary and octal",
		"Counts characters and bytes",
		"Swap turns the result into the input and reads hex back as text",
	],
	howToUse: {
		name: "How to convert a string to hex",
		steps: [
			{ name: "Enter the text", text: "Type or paste it into Plain Text. Spaces and line breaks count." },
			{ name: "Choose the Output delimiter", text: "Space for reading, None for a program." },
			{ name: "Copy the bytes", text: "Copy puts the hex codes on the clipboard, Download saves them as a text file." },
		],
	},
	faqs: [
		{ question: "How do I convert a string to hex in code?", answer: "In Python: \"Hi\".encode().hex(). In Node.js: Buffer.from(\"Hi\").toString(\"hex\"). In a Linux or macOS terminal: printf 'Hi' | xxd -p. All three give 4869." },
		{ question: "What is A in hexadecimal?", answer: "41. The capitals run from 41 to 5A, the small letters from 61 to 7A and the digits from 30 to 39." },
		{ question: "Why does echo give me an extra 0A at the end?", answer: "echo adds a line break, and 0A is its byte. Use printf or echo -n to leave it out." },
		{ question: "Is hex a kind of encryption?", answer: "No. It is another way to write the same bytes, and Swap on this page turns it back at once." },
		{ question: "How long will the hex text be?", answer: "Two digits for each byte. With spaces in between it is three signs per byte, minus one." },
	],
	seoDescription: "Convert a string to hexadecimal UTF-8 bytes, with spaces, commas or nothing in between. A table shows code point, hex, binary and octal of each letter.",
};
