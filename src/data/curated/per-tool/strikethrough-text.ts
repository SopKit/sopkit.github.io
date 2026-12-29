import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Cross out text for places that have no button for it: O̶l̶d̶ ̶p̶r̶i̶c̶e̶ in a bio, a chat or a post. Slashes and underlines are possible as well.

## How it works

Behind each letter comes a second, invisible-width character from Unicode that draws a line through it, U+0336. The letters stay normal letters. That is why the text can be pasted nearly everywhere, and why it looks different from device to device. In some fonts the line has gaps or sits a little too low.

- Strikethrough: a̶b̶c̶
- Slashed: a̷b̷c̷
- Underline: a̲b̲c̲
- Double underline: a̳b̳c̳

Leave spaces without a line breaks the line between words, which is easier to read in longer texts.

## Use the real thing where it exists

WhatsApp crosses out what stands between two ~ signs: ~old~. Discord, Reddit and GitHub want two of them on each side. Word, Google Docs and Gmail have a button. These ways are better, because the text stays searchable.

## Drawbacks

A search for "price" does not find p̶r̶i̶c̶e̶. Screen readers may read nonsense or skip the word, so never put important information into it alone. Each letter counts as two characters, which fills a limit twice as fast. In a user name, the characters are often refused.

There is no button to remove the line again, so keep the plain text somewhere if you need it later. In most editors, the Backspace key first takes away the line and then the letter.`,
	features: [
		"Line through, slash, underline and double underline",
		"Can leave spaces free",
		"Works with accents and emoji",
		"Plain Unicode, no font needed",
		"Copy with one click",
	],
	howToUse: {
		name: "How to cross out text",
		steps: [
			{ name: "Type the text", text: "A word or a short sentence." },
			{ name: "Choose the line", text: "Strikethrough is the usual one." },
			{ name: "Press Cross out", text: "The result appears below." },
			{ name: "Copy and paste", text: "Check how it looks in the app before you post." },
		],
	},
	faqs: [
		{ question: "Does it work on Instagram and X?", answer: "Yes, in posts, comments and bios. The look depends on the device." },
		{ question: "Why do I see boxes or shifted lines?", answer: "The font of the app does not support the character well." },
		{ question: "Can I cross out a price on a web page?", answer: "Use <s> or <del> in HTML, so that search engines and screen readers understand it." },
		{ question: "Does it work with Hindi?", answer: "Partly. The line can break between joined letters." },
	],
	seoDescription: "Create strikethrough text to copy and paste for bios, chats and posts. Also slashed, underlined and double underlined, with free spaces.",
};
