import type { ManualToolContent } from "../../tool-manual-content";

// Behaviour checked in tests/unit/remove-duplicate-lines.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Paste a list and every repeated line is dropped, leaving the first copy of each in its original position. The same page can also show only the lines that repeat, or only the ones that appear once, which answers a different question: not "clean this up" but "what is in here twice?"

## Seven addresses, four people or three?

The box opens with a small mailing list: asha@example.com, lin@example.com, asha@example.com, Asha@example.com, ravi@example.com with a stray space after it, lin@example.com and ravi@example.com. With the default settings the count reads 3 duplicates found, 4 different lines. The two ravi lines match because Trim spaces at both ends is on. The fourth survivor is Asha with a capital A. Turn Case sensitive off and she merges with asha, leaving three lines.

That one setting decides most surprises. For email addresses, domain names and tags, case rarely carries meaning, so switch it off. For product codes, passwords or file names on Linux, leave it on.

## Compare two lists with it

Clean each list by itself first, then paste one under the other.

- Only lines that repeat shows what the two lists share.
- Only lines that appear once shows what is in one list but not in the other. It does not say which of the two an item came from.

This is a quick way to find who has not replied: invited names plus names that answered, and the ones left standing are missing.

## What counts as the same line

The whole line has to match. "Lin, Pune" and "Lin, Mumbai" are different even though the name is the same, so a table that should be unique by one column needs the CSV tool that removes duplicates by column instead. Spaces in the middle of a line count too; if copies differ only there, squeeze the spaces before you paste. Accented letters are compared as you see them: é typed as one character and é built from e plus an accent are treated as equal.

Blank lines are never counted as duplicates of each other. They stay where they are, so paragraphs keep their shape, until you switch on Remove blank lines.

The order of your list does not change. If you want the result in alphabetical order, the line sorter has its own duplicate switch and does both at once.`,
	features: [
		"Keeps the first copy of each line and the original order",
		"Three views: one copy of everything, only lines that appear once, only lines that repeat",
		"Case and trailing spaces can count or be ignored",
		"Shows how many duplicates were found and how many different lines remain",
		"Blank lines are left in place unless you remove them",
		"Works on any script, with Windows or Unix line endings",
		"Copy the result or download it as a .txt file",
	],
	howToUse: {
		name: "How to remove duplicate lines",
		steps: [
			{ name: "Paste the list", text: "Click in Your list. The sample is selected on the first click, so pasting replaces it. Put one item on each line." },
			{ name: "Decide what is equal", text: "Set Case sensitive and Trim spaces at both ends. For email addresses, turn Case sensitive off." },
			{ name: "Choose what to show", text: "Leave Show on One copy of every line, or pick Only lines that repeat to see the duplicates themselves." },
			{ name: "Take the result", text: "Read the count, then press Copy or Download." },
		],
	},
	faqs: [
		{ question: "Does it keep the first or the last copy?", answer: "The first one. Later copies are dropped and nothing else moves." },
		{ question: "Why are two lines that look the same both still there?", answer: "They usually differ in capital letters or in the spaces between words. Turn Case sensitive off, and check for double spaces inside the line." },
		{ question: "Can I see which lines were duplicated?", answer: "Yes. Set Show to Only lines that repeat and you get one copy of every line that occurred two or more times." },
		{ question: "Can it remove rows that share only one column?", answer: "No, it compares complete lines. Use a CSV tool that removes duplicates by a chosen column for that." },
		{ question: "How large a list can I paste?", answer: "There is no fixed limit. A 1.7 MB list with 40,000 lines showed its result one to two seconds after pasting in our test, on a busy computer. Most of that time goes into the browser drawing the text box, not into the comparison." },
	],
	seoDescription: "Paste a list to drop repeated lines and keep the original order. Ignore case or spaces, or show only the lines that repeat or appear once.",
};
