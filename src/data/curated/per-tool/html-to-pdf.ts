import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste HTML code, or open a saved .html file, and get a PDF with proper pages. Styles, tables, colors and pictures that are inside the code are drawn as a browser draws them.

## Pages that break in sensible places

A web page is one long strip. Paper is not, so the strip has to be cut. The converter looks for a good spot: it does not cut through a line of text, a picture or a table row, and it does not leave a heading alone at the foot of a page. Our sample was a stock list with 70 rows. It came out on three A4 pages, with 26 rows on the first, 31 on the second and 13 on the third, and every row was whole.

You can set breaks yourself. The CSS rules page-break-before: always and break-before: page start a new page at that element.

## Two buttons, two kinds of PDF

- Make PDF draws each page as a picture and lays the words invisibly over it. The layout is exact, the words can be searched and copied in every script that runs from left to right, Hindi and Chinese included, and web links can be clicked.
- Print from the browser opens the normal print window. Choose Save as PDF there. The file is smaller, the text stays sharp at any zoom, and Arabic or Hebrew text can be searched too. You may have to turn off the date and address that browsers print at the edge.

For an invoice to archive, take the second. For a quick file without another window, take the first.

## What will be missing

The code runs in a closed frame. Scripts do not start, and nothing is loaded from other addresses. That protects you when you open a page someone sent you, but it means that a picture linked from a website stays empty. A line under the code tells you how many such files there are. Put pictures into the code as data addresses, and styles into a style element.

Because no scripts run, a page that builds itself with JavaScript is blank here. Open such a page in the browser, and print it from there. This tool also does not fetch a web address for you.

Colors written in the newer oklch or lab form are not supported by the first button. It tells you so, and the print button handles them.`,
	features: [
		"Turns pasted code or an .html file into a PDF",
		"Never cuts through a table row, a picture or a line",
		"A4 and US Letter, upright or sideways, with four margin widths",
		"Links in the text stay clickable",
		"Live preview while you type",
		"Loads nothing from outside, so an unknown page cannot report back",
	],
	howToUse: {
		name: "How to convert HTML to PDF",
		steps: [
			{ name: "Add the HTML", text: "Paste the code, or use the Open a file tab for a saved page." },
			{ name: "Set the page", text: "Choose Page size and Margins, and look at the preview." },
			{ name: "Create the PDF", text: "Press Make PDF, or Print from the browser for the smallest file." },
			{ name: "Check the breaks", text: "Leaf through the result. Add a page-break rule if a section should start on a new page." },
		],
	},
	faqs: [
		{ question: "Can I convert a website by its address?", answer: "No, this page takes HTML code only. Open the website in your browser and use its print window with Save as PDF." },
		{ question: "Why are my pictures missing?", answer: "They are linked from another address. Put them into the HTML as data addresses, for instance with an image to Base64 converter." },
		{ question: "My external style sheet is ignored. Why?", answer: "Only styles inside the HTML count. Copy the CSS into a style element at the top." },
		{ question: "How do I force a new page?", answer: "Give the element the style break-before: page." },
		{ question: "Why did the text come out small?", answer: "Something on the page is wider than the paper, such as a broad table. The whole page is then made smaller to fit. Choose a sideways page or make the table narrower." },
		{ question: "Is the text real text?", answer: "With Make PDF you can search and copy it, though what you see is a picture. With Print from the browser it is real text." },
	],
	seoDescription: "Turn HTML code or a saved .html file into a paged PDF. Rows and lines are never cut, links stay clickable, and nothing is loaded from other sites.",
};
