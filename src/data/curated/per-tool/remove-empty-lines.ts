import type { ManualToolContent } from "../../tool-manual-content";

// Behaviour checked in tests/unit/text-lines-engine.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Paste text with gaps in it and this tool deletes the empty lines, so that the remaining lines sit directly under each other. Lines that only look empty, because they hold spaces, tabs or an invisible character, are deleted as well.

## What it does to a shopping list

The sample has seven lines: Milk, a blank, Bread, a line with three spaces, a blank, Eggs and one more blank. After Remove empty lines you have Milk, Bread and Eggs, and the note says 4 of 7 lines were removed.

With Keep one empty line where there was a gap turned on, the same text comes out as Milk, one blank, Bread, one blank, Eggs. Two lines are removed instead of four. That is the setting for articles, emails and code, where one empty line has a job and three do not. Empty lines at the very top and bottom go in both modes.

## Lines that will not go away

If you have tried this with a search for two line breaks in a row and some gaps stayed, those lines were not really empty. Text from web pages can carry no-break spaces or zero-width spaces, and spreadsheets leave tabs behind. All of these count as empty here.

A line with a visible mark on it is kept, even if it is only a dash, a full stop or a pair of quote marks. In a CSV export, a row of commas such as ,,, is therefore not removed.

## What it leaves alone

The remaining lines are not touched. Indents, double spaces and trailing spaces stay as they were, and nothing is joined or sorted. The one change you might notice is in the file itself: Windows line endings are written back as plain line feeds, which every current editor reads.

Pick another tool when the problem is different: the text cleaner removes empty lines, stray spaces and duplicates in one pass, and Remove Line Breaks turns separate lines into a paragraph.`,
	features: [
		"Deletes empty lines and lines with only spaces, tabs or invisible characters",
		"Can keep one empty line between paragraphs",
		"Removes blank lines at the top and the bottom",
		"Leaves the content and indent of every other line unchanged",
		"Shows how many lines were removed out of how many",
	],
	howToUse: {
		name: "How to delete empty lines",
		steps: [
			{ name: "Paste the text", text: "Put it in Text with empty lines." },
			{ name: "Decide about paragraphs", text: "Turn on Keep one empty line where there was a gap if the text has paragraphs or sections." },
			{ name: "Run and copy", text: "Press Remove empty lines, check the count and copy the result." },
		],
	},
	faqs: [
		{ question: "How do I reduce several blank lines to just one?", answer: "Turn on Keep one empty line where there was a gap. Each gap, however long, becomes a single empty line." },
		{ question: "Does it delete lines that contain spaces?", answer: "Yes. A line with only spaces, tabs or zero-width characters counts as empty." },
		{ question: "How can I do the same in Notepad++ or VS Code?", answer: "Notepad++ has Edit, Line Operations, Remove Empty Lines (Containing Blank characters). In VS Code, search with the regular expression option for ^\\s*$\\n and replace it with nothing." },
		{ question: "Will it change the indentation of my code?", answer: "No. Only complete lines are removed; every line that stays is identical to the original." },
		{ question: "Can it remove empty rows from a CSV file?", answer: "Only rows with nothing in them. A row made of commas has visible characters, so use the CSV cleaner for those." },
	],
	seoDescription: "Delete blank lines from any text, including lines with only spaces or invisible characters. Keep one empty line per gap if you need paragraphs.",
};
