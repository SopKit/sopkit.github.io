import type { ManualToolContent } from "../../tool-manual-content";

// Written from RegexTool.tsx (mode "extract") and src/lib/text/regex-match.ts. The invoice example and its CSV were read from the running page.
export const content: ManualToolContent = {
	whatItIs: `Paste a text, describe what you are looking for with a regular expression, and get only the matching pieces as a clean list, one per line. You can take the whole match or just one group of it, drop repeats and save the list as a text or CSV file.

## From a messy text to a table

Suppose these lines come from an accounting mail:

INV-2041 paid 1,200 rupees
INV-2042 open 850 rupees
INV-2041 paid again

The pattern (INV)-(\\d+) (?<state>paid|open) finds three matches. What you do next depends on what you need:

- The whole match gives INV-2041 paid, INV-2042 open, INV-2041 paid.
- Group 2 gives only the numbers 2041, 2042, 2041.
- Group 2 with "Remove repeats" gives 2041 and 2042.
- The CSV file has a line for each match with the columns match, group 1, group 2, state and position. A group with a name passes that name on as the column title, so the file can go straight into a spreadsheet.

Round brackets are what turns a search into an extraction. Put them around the part you want to keep and leave the words around it outside. Order ([A-Z]-\\d+) finds "Order A-1042" and lists A-1042 when you choose Group 1.

## Patterns you do not have to write

Buttons fill in patterns for an e-mail address, a link, a date like 2026-03-14, a number, a hex colour, an IPv4 address, text in quotes and a word that stands twice in a row. They are starting points. The one for IPv4, for example, is made for finding addresses in a log and does not prove that a machine has that address.

## Greedy or not

The most common surprise is a match that is far too long. "(.+)" in a line with two quoted words runs from the first quote to the last. Add a question mark, "(.+?)", and it stops at the next one. If the text you want goes over several lines, also press s, so that the dot includes line breaks.

## Large files and slow patterns

Files up to 10 MB can be opened. The search runs beside the page, so typing stays smooth, and it ends after 3 seconds if a pattern gets lost in its own repetitions. The list and the files hold at most 20,000 matches. For more, or for a job that comes back every week, use grep -oE on Linux and Mac or a short script.

HTML is a special case. Links in simple markup can be found this way, but tags inside tags cannot. The link extractor and the HTML metadata extractor read the structure properly.`,
	features: [
		"Lists the whole match or a single group",
		"Removes repeats and keeps the first order",
		"CSV with a column for each group and the position in the text",
		"Eight ready-made patterns",
		"Flags g, i, m, s, u and y as buttons",
		"Opens text, log, CSV and code files up to 10 MB",
		"Ends a pattern that would run forever",
	],
	howToUse: {
		name: "How to extract text with a regular expression",
		steps: [
			{ name: "Add the text", text: "Paste it into Text to search or use Open a text file." },
			{ name: "Write the pattern", text: "Enter it under Regular expression, or press one of the Ready-made patterns and change it." },
			{ name: "Choose the part", text: "Under What to list, take The whole match or the group that holds your value." },
			{ name: "Clean the list", text: "Switch on Remove repeats if each value should appear once." },
			{ name: "Save it", text: "Copy list and Download .txt give the list, Download .csv gives all groups." },
		],
	},
	faqs: [
		{ question: "How do I extract all numbers from a text?", answer: "Press Number. For whole numbers only, \\d+ is enough. A price such as 1,200 needs the comma in the pattern, as in \\d[\\d,]*." },
		{ question: "How do I get the text between two words?", answer: "Write start(.*?)end and list Group 1. Turn on s if there are line breaks in between." },
		{ question: "Why is only one match in the list?", answer: "The button g is off. It has to be on to go through the whole text." },
		{ question: "Which kind of regular expression is this?", answer: "JavaScript's. Patterns from Python or PHP mostly work, except for things like \\A, (?i) at the start and named groups written as (?P<name>)." },
		{ question: "What is the difference to a regex tester?", answer: "A tester helps you write a pattern and shows where it matches. This page is for the step after it, when you want the matches out of the text." },
		{ question: "Is my text uploaded?", answer: "No. The search runs in your browser, so logs with customer data stay on your computer." },
	],
	seoDescription: "Pull every match of a regular expression out of a text as a list. Choose a group, remove repeats and save TXT or CSV with a column for each group.",
};
