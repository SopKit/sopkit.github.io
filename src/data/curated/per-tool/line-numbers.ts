import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Add a number in front of every line, or take old numbers away. It suits code in a document, a contract that people discuss by line, or a list that needs an order.

## Adding numbers

The start value and the sign behind the number can be chosen: two spaces, a full stop, a colon, a bracket or a tab. With Line the numbers up on the right, 9 and 10 end at the same place, so the text begins in one column. That looks right only in a font with equal widths. In a normal font, choose a tab.

Do not number empty lines skips them, and the next line goes on counting. For code, leave this off, or your numbers will not match those of an editor or an error message.

If you quote a part of a file, set Start at to the number of its first line. A reader can then find the place.

## Removing numbers

Code copied from a book, a PDF or an old website often brings its numbers along. Remove numbers takes them off, together with the sign behind them. Only a number at the very start of a line goes. The space that indents the code behind it stays, which Python needs.

There is one risk. A line that begins with a number of its own, such as "2026 was a good year", looks the same as a numbered line. Check a list like that before you use the result.

## Numbers as text

These numbers are ordinary characters. If you add a line later, the rest does not change by itself. For a document that is still growing, use the numbering of your word processor.`,
	features: [
		"Adds or removes numbers",
		"Any start value",
		"Five signs behind the number",
		"Right-aligned numbers for code",
		"Can skip empty lines",
	],
	howToUse: {
		name: "How to number lines",
		steps: [
			{ name: "Paste the text", text: "Put it into Text or code." },
			{ name: "Choose the task", text: "Set What to do to Add numbers or Remove numbers." },
			{ name: "Set the look", text: "Fill in Start at and choose the sign after the number." },
			{ name: "Press Apply", text: "Copy the result or save it." },
		],
	},
	faqs: [
		{ question: "How do I turn on line numbers in Word?", answer: "Layout, Line Numbers, Continuous. They are shown in the margin and are not part of the text." },
		{ question: "How do I number lines on the command line?", answer: "cat -n file.txt counts all lines, nl file.txt leaves out empty ones." },
		{ question: "Can I count by tens?", answer: "No. Numbers go up by one." },
		{ question: "Will the numbers be copied with the text?", answer: "Yes, they are part of it. For a web page, numbers made with CSS are not copied." },
	],
	seoDescription: "Add line numbers to text or code, or remove them. Choose the start value, the sign after the number and whether empty lines count.",
};
