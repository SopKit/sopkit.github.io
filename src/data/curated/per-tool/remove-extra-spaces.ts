import type { ManualToolContent } from "../../tool-manual-content";

// Behaviour checked in tests/unit/text-lines-engine.test.ts.
export const content: ManualToolContent = {
	whatItIs: `This tool turns every run of spaces and tabs into a single space and trims both ends of each line. Your line breaks stay where they are, which is what separates it from a tool that joins lines.

The sample shows the usual mess: three spaces before "meeting", a tab before "Friday", spaces in front of the comma and the full stop, and an indented second paragraph. Press Remove extra spaces and it reads "The meeting is on Friday , not Thursday ." with "Bring the report !" below: 14 characters gone. The gaps before the punctuation are still there, because one space is one space. Turn on Remove spaces before , . ; : ! ? and the lines become "The meeting is on Friday, not Thursday." and "Bring the report!", 17 characters shorter than the original.

Leave that switch off for French, where a space before ; : ! ? is correct.

## Spaces you cannot see

Some characters look like a normal space but are not, and that is why a search or a spreadsheet lookup fails on text that seems fine:

- No-break spaces, common in text copied from web pages. They are turned into ordinary spaces.
- The wide space used in Chinese and Japanese typing. Also turned into an ordinary space.
- Zero-width spaces and the invisible byte order mark at the start of some files. They are deleted, and they count in the total.

Two other invisible characters, the zero-width joiner and non-joiner, are kept on purpose. Persian and Hindi spelling use them, and the joiner holds combined emoji such as families together.

## Code and indented text

By default the spaces at the start of a line go too. That would ruin Python or YAML. Turn on Keep spaces at the start of lines and the indent is left exactly as it was while the rest of the line is cleaned. Text lined up in columns with spaces loses its alignment in either case.

A line that holds nothing but spaces becomes an empty line; it is not deleted. Use Remove Empty Lines for that.

If your spreadsheet has the same problem, TRIM in Excel removes extra ordinary spaces but does not touch the no-break kind, which is why cells copied from a website often still do not match after TRIM.`,
	features: [
		"Reduces repeated spaces and tabs to one space",
		"Trims the start and end of every line, keeping the line breaks",
		"Converts no-break and wide spaces to ordinary ones",
		"Deletes zero-width spaces without breaking emoji or Hindi spelling",
		"Optional: close gaps before punctuation",
		"Optional: keep the indent of code",
	],
	howToUse: {
		name: "How to remove extra spaces",
		steps: [
			{ name: "Paste the text", text: "Replace the sample in Text with extra spaces." },
			{ name: "Set the two switches", text: "Turn on the punctuation switch for English text, and Keep spaces at the start of lines for code." },
			{ name: "Clean it", text: "Press Remove extra spaces. The second box says how many characters were removed." },
			{ name: "Copy the result", text: "Press Copy, or Download to save clean-spaces.txt." },
		],
	},
	faqs: [
		{ question: "How do I remove all spaces, not only the extra ones?", answer: "Use Find and Replace: type one space in the Find box and leave the replacement empty." },
		{ question: "Will it join my lines together?", answer: "No. Every line break stays. To join lines, use Remove Line Breaks." },
		{ question: "Why does Excel still not match two cells after TRIM?", answer: "Text from web pages often contains no-break spaces, which TRIM leaves in place. Cleaning the column here turns them into ordinary spaces." },
		{ question: "Is two spaces after a full stop wrong?", answer: "It is a typewriter habit, and most style guides now ask for one. This tool reduces them to one everywhere." },
		{ question: "Are tabs removed as well?", answer: "Yes, a tab becomes one space. Do not use this on tab-separated data, or the columns will merge." },
	],
	seoDescription: "Turn double spaces, tabs and no-break spaces into single spaces and trim every line. Line breaks stay, and code indents can be kept.",
};
