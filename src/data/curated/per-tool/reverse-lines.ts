import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a list upside down: the last line comes first and the first line last. The words in each line stay as they are.

## Where a reversed list helps

- A log file that writes the newest entry at the bottom, when you want to read it from the top
- A chat export or a bank statement in the wrong order
- Steps for taking something apart, made from the steps for building it
- A countdown made from a list that counts up

1. Preheat the oven, 2. Mix the flour, 3. Bake for 25 minutes becomes 3, 2, 1. The numbers move with their lines and are not written again. If you need a fresh numbering, remove the old numbers first with the line numbers tool and add new ones after reversing.

## Entries over several lines

The tool knows lines and not entries. An error message with ten lines below it is torn apart: its details would stand above the message. Join such entries into one line each before you reverse them, or use a program that knows the format of the log.

A header row is moved to the bottom as well. For a table, cut the header off, reverse the rest and put it back on top.

## Empty lines

They keep their place between their neighbours, seen from the other side. Leave out empty lines drops them. A line break at the end of the text does not create an empty first line.

Reversing is not sorting. If the lines should follow the alphabet or a number, use the line sorter, which also sorts from Z to A.`,
	features: [
		"Reverses the order of any number of lines",
		"Leaves the text inside each line alone",
		"Can leave out empty lines",
		"Accepts line ends from Windows, macOS and Linux",
		"Saves the result as a text file",
	],
	howToUse: {
		name: "How to reverse the order of lines",
		steps: [
			{ name: "Paste the list", text: "Put one entry on each line." },
			{ name: "Decide about gaps", text: "Switch on Leave out empty lines if they are not needed." },
			{ name: "Press Reverse lines", text: "The last line is now the first." },
			{ name: "Copy", text: "Take the result back into your document." },
		],
	},
	faqs: [
		{ question: "How do I reverse the letters instead?", answer: "Use the text reverser, which turns words and letters around." },
		{ question: "How do I do this in Excel?", answer: "Add a column with numbers counting up and sort by it from large to small." },
		{ question: "Is there a command for it?", answer: "tac file.txt on Linux, tail -r file.txt on macOS." },
		{ question: "Does it work with a million lines?", answer: "Yes, though the text box itself gets slow with very large texts." },
	],
	seoDescription: "Reverse the order of lines, so the last comes first. For logs, chats and lists, with an option to leave out empty lines.",
};
