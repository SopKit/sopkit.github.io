import type { ManualToolContent } from "../../tool-manual-content";

// Behaviour checked in tests/unit/text-lines-engine.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Paste text, type what to look for and what to put in its place, and Replace all changes every match in one go and tells you how many there were. Leave the second box empty to delete the matches instead.

## Why "cat" turned into "foxalogue"

The example that is filled in replaces cat with fox in two lines. With the starting settings the result is "The fox sat by the foxalogue." and "Cat food is on the list: fox, dog, bird." Three replacements, and two of the usual accidents: a word inside a longer word was changed, and Cat with a capital was missed.

Turn on Whole words only and turn off Match case, then run it again. Now catalogue survives and the second line starts with "fox food". The count is three again, but they are the right three. The replacement goes in exactly as typed, so a match at the start of a sentence loses its capital; fix those afterwards or run the capitalised word as a separate pass.

## Symbols are only symbols

In the normal mode, a full stop finds a full stop and a dollar sign finds a dollar sign. You can search for 1.5, (a), C++ or a web address without escaping anything, and special codes in the replacement are not interpreted.

## Regular expressions

Turn on Regular expression when the thing you want to match is a pattern. The rules are those of JavaScript. Three that come up often:

- Turn 29/12/2026 into 2026-12-29: find (\\d{2})/(\\d{2})/(\\d{4}) and replace with $3-$2-$1. Each pair of brackets is remembered, and $1 to $3 put the pieces back in a new order.
- Delete spaces at the ends of lines: find [ \\t]+$ and leave the replacement empty. The $ matches at the end of every line, not only the last.
- Put each item of "red; green; blue" on its own line: find a semicolon followed by a space, and type a backslash and the letter n as the replacement. Backslash t gives a tab.

A pattern with an error, such as an opening bracket that is never closed, is reported and nothing is changed. A badly built pattern with nested repeats can keep the page busy for a long time on a large text; if that happens, close the tab and try something simpler.

## When nothing matches

You get a message, not a silent copy of your text. The usual causes are a capital letter with Match case on, two spaces where you typed one, or curly quotes in the text and straight ones in the Find box.

There is no undo button, but the text you pasted stays in the first box, so you can change the settings and run it again. To chain several replacements, copy the result back into the top box.`,
	features: [
		"Replaces every match at once and shows the number of replacements",
		"Match case and Whole words only switches",
		"Whole-word matching works for accented letters and Hindi vowel signs",
		"Plain search by default, so dots, brackets and dollar signs need no escaping",
		"Optional JavaScript regular expressions with $1 groups, line breaks and tabs",
		"Tells you when nothing matched or when a pattern is not valid",
	],
	howToUse: {
		name: "How to find and replace text",
		steps: [
			{ name: "Paste the text", text: "Put it in the Text box, replacing the example." },
			{ name: "Fill in both boxes", text: "Type the words to look for in Find and the new words in Replace with. An empty second box deletes the matches." },
			{ name: "Limit the matches", text: "Set Match case and Whole words only so that parts of other words are left alone." },
			{ name: "Run it", text: "Press Replace all, compare the number of replacements with what you expected, then copy or download the result." },
		],
	},
	faqs: [
		{ question: "Can I replace a word without changing longer words that contain it?", answer: "Yes. Turn on Whole words only. A match is skipped if a letter, digit or underscore touches it on either side." },
		{ question: "How do I replace something with a new line?", answer: "Turn on Regular expression and type a backslash followed by the letter n in the Replace with box." },
		{ question: "Can I search for several words at once?", answer: "With Regular expression on, separate them with a vertical bar: cat|dog|bird. All of them get the same replacement." },
		{ question: "Does it work on Word or PDF files?", answer: "No, only on text you paste. Bold, links and other formatting are lost when you paste into the box." },
		{ question: "Can I choose which matches to change one by one?", answer: "No. Every match is replaced. Use a longer search phrase to narrow it down, or do it in a text editor that steps through matches." },
	],
	seoDescription: "Paste text and replace every match of a word or phrase at once. Match case, whole words or regular expressions, with a count of the changes.",
};
