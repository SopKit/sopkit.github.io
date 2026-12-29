import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Run JavaScript in your browser and read the output under the code. console.log, warnings, tables and errors all appear in the Console, and an error names the line in your own text.

## What you see

Write null.x on the second line and press Run. The answer is "Uncaught TypeError: Cannot read properties of null (reading 'x') (line 2)". Objects and lists are printed with their content, so [1, 2, 3].map(n => n * n) can be checked without another tool. Remember that a line on its own prints nothing. Write console.log(...) around what you want to see.

Code with await works too, and so does a timer: its output appears when the time is over.

## The place where it runs

The script gets an empty page in a separated frame. It has a document, so you can add elements in the HTML tab and work with them. It cannot reach the cookies, the storage or the page of this site.

Requests with fetch are blocked until you allow files from the web. Even then the other server has to agree through CORS. Many public APIs do.

## An endless loop

while (true) {} stops everything that runs in the frame, and with it often this tab. Run while I type is off here for that reason. If it happens, close the tab. Copy longer work into a file from time to time.

## What is different from Node.js

There is no require, no file system and no process. In return you have the DOM, canvas and all other parts of the browser. The version of the language is that of your browser, so the newest functions work here first.`,
	features: [
		"Console with logs, warnings and errors in the order they happen",
		"Line numbers that match your code",
		"Supports await, timers, classes and modules of the language",
		"An HTML tab for scripts that need elements",
		"Separated from this site and without network access by default",
	],
	howToUse: {
		name: "How to run JavaScript",
		steps: [
			{ name: "Write the code", text: "Use the JavaScript tab." },
			{ name: "Print the values", text: "Put console.log() around what you want to know." },
			{ name: "Press Run", text: "Every run starts with a fresh page and an empty console." },
			{ name: "Copy the output", text: "Press Copy output to keep it." },
		],
	},
	faqs: [
		{ question: "Why do I see no output?", answer: "The code printed nothing. Add console.log, or look for an error in red." },
		{ question: "Can I import npm packages?", answer: "Only as a script from a CDN, after you switch on Allow files from the web." },
		{ question: "Can I use it to learn?", answer: "Yes. Small steps with a printed value after each one teach more than long scripts." },
		{ question: "Does TypeScript work?", answer: "No. The types have to be removed first." },
	],
	seoDescription: "Run JavaScript in the browser and see logs and errors with line numbers. Separated from the site, no network unless you allow it, works with HTML.",
};
