import type { ManualToolContent } from "../../tool-manual-content";

// Three-digit limit of \ddd: POSIX printf utility.
export const content: ManualToolContent = {
	whatItIs: `Each byte of your text becomes a three-digit octal number between 000 and 377. Tea is 124 145 141. The digits are always three, with zeros in front where needed, so a space is 040 and a line break is 012.

## Where people need it

Shell scripts are the main reason. printf understands a backslash with up to three octal digits, and this works in shells where \\x is not available. printf '\\303\\251' prints é in a UTF-8 terminal. To build such a string, convert the text, then write a backslash in front of every group. The full three digits matter: \\1015 is A followed by the character 5, because the escape stops after three digits.

Old formats use octal as well, and it is a popular step in puzzles, since 8 and 9 never occur.

## One letter, several codes

The codes are bytes in UTF-8. English letters are one byte. é is 303 251, ₹ is 342 202 271, and most emoji have four codes. The table below the result shows which codes belong to which character. A converter that gives a single number such as 351 for é is showing the Unicode number and not what a file contains.

## Three bits at a time

T is 84, or 01010100 in binary. Cut it from the right into 01 010 100 and read 1, 2, 4. That is why the first digit is never above 3: only two bits are left for it.`,
	features: [
		"Three octal digits for every byte, padded with zeros",
		"UTF-8 bytes for accents, currency signs, Indian scripts and emoji",
		"Separated by a space, a comma, a new line or nothing",
		"Unseparated output can still be read back, because every code has three digits",
		"Table with code point, hex, binary and octal for each character",
	],
	howToUse: {
		name: "How to write text in octal",
		steps: [
			{ name: "Type the text", text: "Use the Plain Text box. Line breaks count as characters." },
			{ name: "Choose the separator", text: "Output delimiter offers Space, Comma, Newline and None." },
			{ name: "Take the result", text: "Copy it or save it with Download. Swap decodes octal again." },
		],
	},
	faqs: [
		{ question: "What is A in octal?", answer: "101, which is 65 in decimal. Small a is 141." },
		{ question: "Why do some codes start with 0?", answer: "Bytes below 64 need only two octal digits. The zero keeps the width at three, so codes can be joined without mistakes." },
		{ question: "Can I get backslashes in the output?", answer: "No, the tool writes the digits only. In an editor, replace each space by a space and a backslash, or put \\ in front by hand." },
		{ question: "Is this for numbers such as 493?", answer: "No. Here 493 is three characters, 064 071 063. The number 493 is 755 in octal, which the decimal to octal converter gives." },
	],
	seoDescription: "Write text as three-digit octal codes, one for each UTF-8 byte. Fits \\ddd escapes in printf and shell scripts, and handles accents and emoji.",
};
