import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Write a regular expression, paste some text and see every match, its position and its groups while you type. A second tab shows what a replacement would do. It runs with the JavaScript engine of your own browser, so the result is what your web code will do.

## A worked example

Bank exports often write dates as 05/11/2025, and a database wants 2025-11-05. This pattern has three groups, two of them with a name:

(?<day>\\d\\d)\\/(?<month>\\d\\d)\\/(\\d{4})

In the text "Paid 05/11/2025, due 20/01/2026" it finds two matches. On the Replace tab, the replacement $3-$<month>-$<day> gives "Paid 2025-11-05, due 2026-01-20". Numbered groups are written $1, $2 and so on, named groups $<name>, and the whole match is $&.

## The flags

- g finds all matches and not only the first
- i ignores capitals
- m lets ^ and $ match at every line
- s lets the dot match a line break
- u reads emoji and rare letters as one character and allows \\p{L} for any letter
- y matches only at the current position

## When a pattern hangs

Some patterns need more time than the age of the universe on certain texts. (a+)+$ against a long row of the letter a followed by an exclamation mark is the classic case, because the engine tries every way to divide the row. The tester runs in a separate thread and stops after 3 seconds with a message. If you see it, do not put that pattern into a form or a server: the same text would freeze it there.

## Differences to other languages

Most of the syntax is shared with Python, PHP and Java, but not all of it. JavaScript has no \\A and \\z, no possessive quantifiers such as a++, and no comments inside a pattern. Python writes a named group as (?P<name>...). Test a pattern for another language in that language before you rely on it.`,
	features: [
		"Matches, positions, numbered and named groups while you type",
		"Replace tab with $1, $<name> and $&",
		"Six flags as buttons",
		"Stops a runaway pattern after 3 seconds",
		"Ready-made patterns for dates, addresses and numbers",
		"Copies the matches or saves them as CSV",
	],
	howToUse: {
		name: "How to test a regular expression",
		steps: [
			{ name: "Enter the pattern", text: "Type it into Regular expression without the slashes around it, or start from Ready-made patterns." },
			{ name: "Set the flags", text: "Press g to see all matches and i to ignore capitals." },
			{ name: "Add the text", text: "Paste lines that should match and lines that should not into Text to search." },
			{ name: "Look at the groups", text: "Matches and groups lists each hit with its position." },
			{ name: "Try a replacement", text: "Open Replace and write the new text with $1 or $<name>." },
		],
	},
	faqs: [
		{ question: "Why does my pattern find only one match?", answer: "The g flag is off. Without it the search ends at the first hit." },
		{ question: "How do I match a dot or a question mark itself?", answer: "Put a backslash in front: \\. and \\?. Inside square brackets most signs need none." },
		{ question: "Why does \\w not match é or हिन्दी?", answer: "\\w means a to z, A to Z, digits and the underscore. Use \\p{L} with the u flag for letters of every language." },
		{ question: "Do I write the slashes?", answer: "No. /abc/i is the notation of JavaScript code. Here you enter abc and press the i button." },
		{ question: "Can I share a pattern with a colleague?", answer: "Copy the pattern together with its flags. The page does not store either of them." },
	],
	seoDescription: "Test a JavaScript regular expression with live matches, groups and replacement. Stops patterns that hang after 3 seconds and exports matches as CSV.",
};
