import type { ManualToolContent } from "../../tool-manual-content";

// Byte layout checked against RFC 3629.
export const content: ManualToolContent = {
	whatItIs: `Hex to text reads every two hexadecimal digits as one byte and shows the characters. 48 65 6C 6C 6F is Hello, and so is 48656c6c6f without spaces and in small letters.

## Formats it takes as they are

- 48 65 6C, 48,65,6C or one byte on each line
- 48-65-6C, as .NET prints a byte array
- 48:65:6C, as certificates and network tools print it
- 0x48, 0x65 or 0x480x65, from C and Java source
- \\x48\\x65 from Python and C strings. Letters between the escapes stay, so caf\\xc3\\xa9 gives café.
- %48%65 from a web address

A hex dump with offsets and a text column needs trimming first. Copy the middle columns only, or the offsets are decoded as well.

## Reading the bytes

Values from 20 to 7E are ASCII. 20 is a space, 30 to 39 are the digits, 41 to 5A the capitals and 61 to 7A the small letters. 0A is a line break and 0D 0A is a line break from Windows.

Bytes from 80 up belong to longer UTF-8 characters. C3 B6 is ö, three bytes that start with E0 to EF are one letter or sign, and four that start with F0 are an emoji or a rare character. The breakdown table shows which bytes went into which character.

## When it is not UTF-8

48 00 69 00 is Hi in UTF-16 as Windows stores it. The zero bytes stay in the result here, and a note points to them. Remove the 00 pairs and English text reads normally. A lone E9 is é in Windows-1252 and is shown as �, because UTF-8 does not allow it by itself.

Hex that gives nothing but noise is usually not text at all. A 32-digit or 64-digit value is typically an MD5 or SHA-256 hash, and a hash cannot be turned back into words.`,
	features: [
		"Reads pairs with spaces, commas, hyphens, colons, 0x, \\x or % between them",
		"Keeps normal letters between \\x escapes, as in Python output",
		"UTF-8 decoding for accents, Indian scripts and emoji",
		"Notes for invalid bytes and for UTF-16",
		"Names the digit that is not hexadecimal",
		"Shows the bytes behind each character",
	],
	howToUse: {
		name: "How to read a hex string",
		steps: [
			{ name: "Paste", text: "Put the digits into Hexadecimal Bytes. Capital or small letters make no difference." },
			{ name: "Look at the text", text: "Plain Text changes at once. A red message means the digits cannot be split into bytes." },
			{ name: "Copy or save", text: "Use Copy, or Download for a .txt file. Swap writes text as hex." },
		],
	},
	faqs: [
		{ question: "Is hex to ASCII the same as hex to text?", answer: "For bytes up to 7F it is. Higher bytes are not ASCII, and here they are read as UTF-8." },
		{ question: "Why does it say a digit is missing?", answer: "A byte is two hex digits. An unbroken string with an odd number of digits has lost one, and every pair after the gap would be wrong." },
		{ question: "What is 0A or 0D in the hex?", answer: "0A is the line feed and 0D the carriage return. They become line breaks in the result and are not visible as signs." },
		{ question: "Can I decode a file?", answer: "Paste its bytes, or open the file in the hex viewer, which shows bytes and text side by side." },
		{ question: "How do I convert a hex number like 1F4 to 500?", answer: "That is a number and not text. The hex to decimal converter does it." },
	],
	seoDescription: "Decode hex to readable text. Accepts spaces, colons, hyphens, 0x, \\x and % formats, reads UTF-8, and tells you when a digit is missing.",
};
