import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a PDF back into a Word file you can edit. You get paragraphs, headings, simple tables and pictures, not a page of loose lines.

## Why this is harder than it sounds

A PDF has no paragraphs. It only says: put these letters at this spot. So the converter has to work out what belongs together. It joins the lines of a paragraph, closes words that were split by a hyphen at the end of a line, takes larger letters for headings, and builds a table where the same gaps appear in several lines, one below the other.

That works well for letters, reports, contracts and CVs. It is a guess, though, and you should read the result once.

## A report as a test

Our sample was a four-page report with a title, a section heading, two lists, a small table and two pictures. The Word file had the title as Heading 1 and the section as Heading 2, a real table with three rows, both pictures at their size, and each paragraph in one piece. One thing was not perfect: a paragraph that ran over the end of a page became two, because each PDF page starts a new page in Word.

Filled-in forms are read too. The answers stand next to their questions, and ticked boxes are shown as ticked.

## What does not come along

- The exact look. Fonts are set to Calibri in the size, bold or italic of the original.
- Columns, text boxes, colors and backgrounds. A newsletter becomes one long text.
- Links. The words are there, the address behind them is not.
- Headers and page numbers arrive as normal lines.

If you need the page to look the same down to the millimetre, a PDF editor is the right tool, not a converter.

## Scans

A scanned page holds a picture and no letters. It is put into the Word file as a picture, and the report names the page. To edit that text, run the OCR tool on the PDF first and convert the new file.`,
	features: [
		"Joins lines into real paragraphs and closes split words",
		"Finds headings, lists and simple tables",
		"Brings pictures along at their size",
		"Includes the answers of filled-in forms",
		"Keeps paper size, bold, italic and letter sizes",
		"Converts all pages or only the ones you type",
	],
	howToUse: {
		name: "How to convert a PDF to Word",
		steps: [
			{ name: "Choose the PDF", text: "Drop the file. Its name and number of pages appear." },
			{ name: "Pick pages", text: "Leave Pages to convert empty, or type 1, 3-5." },
			{ name: "Convert", text: "Press Convert to Word. The report counts words, tables and pictures." },
			{ name: "Check it", text: "Download the DOCX file, open it in Word or Google Docs, and compare it with the PDF." },
		],
	},
	faqs: [
		{ question: "Can I open the file in Google Docs or LibreOffice?", answer: "Yes. It is a normal .docx file." },
		{ question: "Why does my Word file contain only pictures?", answer: "The PDF is a scan. Use the OCR tool first and convert its result." },
		{ question: "Why did a table turn into plain lines?", answer: "Its columns were very close together, or a cell had several lines. Mark the lines in Word and use Convert Text to Table." },
		{ question: "Is the layout kept?", answer: "The order, the headings and the paper size, yes. Columns, colors and exact positions, no." },
		{ question: "Can I convert a locked PDF?", answer: "Unlock it first with the password you know, then convert the copy." },
		{ question: "Is my document sent to a server?", answer: "No. The conversion is done in your browser." },
	],
	seoDescription: "Convert a PDF to an editable Word file with paragraphs, headings, simple tables and pictures. Scanned pages are pointed out. Runs in your browser.",
};
