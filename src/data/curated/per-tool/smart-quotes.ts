import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Replace curly quotation marks and apostrophes with the straight ones from the keyboard. “I’m ready” becomes "I'm ready". Code, command lines and many import programs accept only the straight kind.

## How the curly ones get in

Word, Pages, Google Docs and phones change quotes while you type. That is good typography, and it breaks everything a machine should read. A command copied from a document fails with a strange message. JSON is refused. A search for don't does not find don’t. If a line looks right and still does not work, the quotes are the first thing to check.

## What is replaced

- “ ” „ and the double low and high forms become "
- ‘ ’ ‚ and the prime ′ used for feet and minutes become '
- With the second option, a short dash becomes one hyphen, a long dash two, … three dots, and no-break spaces become normal ones

French « » and the marks of other scripts are left alone, because they are correct there and have no straight twin.

The number of replaced signs is shown. Five in the sample: two double quotes, two apostrophes and one prime.

## Which form is right?

For readers, the curly one. Books, articles and web pages look better with it, so do not run a finished text through this tool. For code, CSV, terminals, regular expressions and passwords, only the straight one is right.

To stop the problem at its source, switch the function off. In Word it is in AutoCorrect under AutoFormat As You Type, in Google Docs under Tools, Preferences, "Use smart quotes", on an iPhone in the keyboard settings as Smart Punctuation.`,
	features: [
		"Straight quotes for all common curly forms, German and Dutch low quotes included",
		"Prime signs for feet and inches too",
		"Dashes, dots and no-break spaces on request",
		"Counts the replacements",
		"Leaves everything else exactly as it was",
	],
	howToUse: {
		name: "How to make quotes straight",
		steps: [
			{ name: "Paste the text", text: "Put it into Text with curly quotes." },
			{ name: "Decide about the rest", text: "Switch on the option for dashes and spaces if the text is code." },
			{ name: "Press Make quotes straight", text: "Compare the number of replacements with what you expect." },
			{ name: "Copy", text: "Paste the result into your editor or terminal." },
		],
	},
	faqs: [
		{ question: "Can it make curly quotes from straight ones?", answer: "No, only the way described here. A word processor does it while you type." },
		{ question: "Why does my JSON fail with an unexpected token?", answer: "Often because of “ or ”. JSON allows only the straight double quote." },
		{ question: "Is ’ an apostrophe or a quote?", answer: "Both. Unicode recommends the same sign, U+2019, for the two uses." },
		{ question: "Does it change backticks?", answer: "No. A backtick has a meaning of its own in code." },
	],
	seoDescription: "Change curly quotes and apostrophes to straight ones for code, JSON, CSV and terminals. Optional: long dashes, ellipses and no-break spaces.",
};
