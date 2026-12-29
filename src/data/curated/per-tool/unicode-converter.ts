import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Write emoji, accents and other scripts as escape codes that survive in plain ASCII files, or turn such codes back into characters. "Café 🌐" becomes Caf\\u00E9 \\u{1F310} in JavaScript.

## One character, six spellings

The globe 🌐 has the number U+1F310. Every language writes it in its own way:

- JavaScript: \\u{1F310}
- JSON and Java: \\uD83C\\uDF10, two halves, because these know only four digits
- Python: \\U0001F310, always with eight digits
- CSS: \\1F310, followed by a space if a letter or digit comes next
- HTML: &#x1F310;
- In documents: U+1F310

A code from one language often fails in another. \\u{1F310} in a JSON file is an error, and \\uD83C\\uDF10 in Python gives two broken halves. That is the usual reason for a question mark in a box.

## When do you need codes?

Less often than ten years ago. If a file is saved as UTF-8, you can write é and 🌐 directly. Codes still help when a tool on the way damages everything outside ASCII, in a CSS content rule, and for characters nobody can see, such as a zero-width space. \\u200B in the source tells the next person that it is there on purpose.

## Decoding

Set Direction to Decode and paste text with any of these codes, also mixed. It is handy for log files and API answers full of \\u0926\\u093F. Text without a code is left alone. CSS codes have no end mark, so they are read only when CSS is chosen under Write characters as.

Convert plain letters too writes even A to Z as codes. That is for puzzles and tests, not for hiding anything.`,
	features: [
		"Six notations: JavaScript, JSON and Java, Python, CSS, HTML and U+",
		"Correct pairs for characters above U+FFFF",
		"Decodes all of them, also when several notations are mixed",
		"Leaves plain letters readable unless you want codes for all",
		"Makes invisible characters visible as codes",
	],
	howToUse: {
		name: "How to convert Unicode text",
		steps: [
			{ name: "Choose the direction", text: "Encode makes codes, Decode reads them." },
			{ name: "Choose the notation", text: "Set Write characters as to the language of your file." },
			{ name: "Paste the text", text: "Any length and any script works." },
			{ name: "Run and copy", text: "Press Run, then paste the result between the quotes in your code." },
		],
	},
	faqs: [
		{ question: "What is the \\u code for the rupee sign?", answer: "\\u20B9. In HTML it is &#x20B9;." },
		{ question: "Why does an emoji need two codes in JSON?", answer: "JSON has room for four hexadecimal digits in a code. Larger numbers are divided into a pair of surrogates." },
		{ question: "How do I read \\u0928\\u092E?", answer: "Set Direction to Decode and paste it. The result is नम." },
		{ question: "Is this encryption?", answer: "No. Every browser and every editor can read the codes." },
	],
	seoDescription: "Convert text and emoji to Unicode escapes for JavaScript, JSON, Java, Python, CSS or HTML, or decode them. Correct pairs for characters above U+FFFF.",
};
