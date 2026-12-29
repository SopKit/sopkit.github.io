import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `See what a text is really made of. Each character is listed with its Unicode number, its bytes in UTF-8, its units in UTF-16 and its kind. That shows invisible signs, look-alikes and emoji that consist of several parts.

## Three things it uncovers

Invisible characters. A code that refuses to work, a password that is "wrong", two equal words that are not equal: often a U+200B (zero-width space) or a U+00A0 (no-break space) was copied along. In the list they have a line of their own.

Look-alikes. The Cyrillic letter а (U+0430) looks like the Latin a (U+0061). False web addresses are made this way. If one letter in a Latin word has a number starting with U+04, somebody did that on purpose or typed with the wrong keyboard.

Combined characters. The family emoji 👨‍👩‍👧 is three people joined with two U+200D signs, five entries in all. é can be one character (U+00E9) or an e followed by an accent (U+0065 U+0301). Both look the same and are not equal to a program until they are normalised.

## Reading a line

"é" · U+00E9 · UTF-8 c3a9 · UTF-16 00E9 · Letter

The bytes in UTF-8 are what stands in the file. One to four bytes are possible, so the length of a text in bytes and in characters differ. The UTF-16 units are what JavaScript counts: "🌐".length is 2, because the globe needs the pair D83C DF10.

In Hindi, क्षि is four characters: क, the sign that removes its vowel, ष and the vowel ि. It is one sign to a reader. For that reason, cutting a text after a fixed number of characters can break a word in the middle of a letter.`,
	features: [
		"Number, UTF-8 bytes, UTF-16 units and kind for each character",
		"Shows zero-width and no-break spaces",
		"Splits emoji into their parts",
		"Works with every script",
		"Good for finding letters from another alphabet",
	],
	howToUse: {
		name: "How to inspect a text",
		steps: [
			{ name: "Paste a short text", text: "Take only the part that behaves strangely." },
			{ name: "Run it", text: "Press Run Unicode Inspector." },
			{ name: "Read the kinds", text: "Look for Format, Mark and Separator among the letters." },
			{ name: "Compare", text: "Inspect the version that works as well, and look for the line that differs." },
		],
	},
	faqs: [
		{ question: "What is U+200B?", answer: "The zero-width space. It has no width and marks a place where a line may break. Websites insert it, and it is copied without notice." },
		{ question: "How do I remove hidden characters?", answer: "The text cleaner removes them, and the whitespace visualizer shows where they are." },
		{ question: "What is a code point?", answer: "The number of a character in Unicode, written as U+ with hexadecimal digits." },
		{ question: "Why does an emoji have length 7 or more?", answer: "It is built from several emoji and joining signs, and most of them count as two units." },
	],
	seoDescription: "List every character of a text with its Unicode number, UTF-8 bytes, UTF-16 units and kind. Finds invisible signs, look-alike letters and emoji parts.",
};
