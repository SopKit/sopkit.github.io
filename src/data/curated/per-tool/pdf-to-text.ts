import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This converter reads the letters stored in a PDF and gives them to you as plain text, on the screen and as a .txt file. No fonts, no pictures, no columns: just words you can paste into a mail, a search or a script.

## Does your PDF contain text at all?

Open the PDF in any reader and try to mark a sentence with the mouse. If single words turn blue, there is text in the file and it will come out here. If the whole page is marked like a photo, the file is a scan. Then the tool says that there are only pictures of text on these pages and sends you to the OCR tool, which reads letters from pictures.

## What we got from two sample files

A six-page file with sheets turned in different directions gave six clean lines, starting with "Sheet one, A4" and "Sheet two, turned 90". The turn does not matter, because text is read from the file and not from the picture of the page.

The second sample was a membership form that somebody had filled in. In a PDF, answers are stored apart from the printed page, and many converters forget them. Here they are listed after the page text under Form answers, for example "pin: 835215" and "city: Mesra".

## How the text is arranged

- Lines end where they end on the page. A paragraph of five lines arrives as five lines.
- Pages are parted by an empty line.
- Words come in the order in which the PDF stores them. For letters and books that is the reading order. In a newsletter with columns, or a poster, parts can come in a surprising order.
- Tables lose their grid. Use the converter to CSV or Excel when you need rows and columns.

## If the words are wrong

Now and then the text looks fine in the reader and comes out as nonsense. The PDF then uses a font that lacks the table that says which shape is which letter. No converter can read that table back; run OCR on the file instead, since OCR goes by the look of the letters.`,
	features: [
		"Shows the text on the page and saves it as a .txt file",
		"Lists the answers of a filled-in form",
		"Reads chosen pages only, for example 2-5",
		"Opens locked files with the password you type",
		"Says clearly when a PDF is a scan without text",
		"Reads sideways pages like upright ones",
	],
	howToUse: {
		name: "How to convert a PDF to text",
		steps: [
			{ name: "Choose the PDF", text: "Drop it on the page. A locked file asks for its password first. Fill in Pages if you need only a part." },
			{ name: "Convert", text: "Press Convert to text. The text appears below." },
			{ name: "Use it", text: "Copy the text, or download the .txt file." },
		],
	},
	faqs: [
		{ question: "How do I join the broken lines?", answer: "Paste the text into a word processor and replace single line ends with a space, or convert to Word instead, where lines are joined into paragraphs." },
		{ question: "Can it read a scanned PDF?", answer: "No. A scan holds only pictures. Use the OCR tool for scans." },
		{ question: "Are bold text and headings kept?", answer: "No, a .txt file cannot hold any formatting. Convert to Word or Markdown if you need it." },
		{ question: "Does it work for Hindi, Arabic or Chinese?", answer: "Yes, if the PDF stores the letters properly. The file is saved as UTF-8, which has room for all scripts." },
		{ question: "Why are some spaces missing or doubled?", answer: "A PDF stores positions, not always spaces. The gaps are worked out from the distance between pieces of text, and that can miss." },
	],
	seoDescription: "Extract the text of a PDF to copy or save as a .txt file. Includes the answers of filled-in forms, opens locked files with a password, and spots scans.",
};
