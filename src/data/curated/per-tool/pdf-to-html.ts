import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `The converter reads the text of a PDF and builds a plain web page from it, with real headings, paragraphs, lists, tables and links. The result is one HTML file with a small style sheet inside. Nothing else is needed to open it, and nothing in it is loaded from elsewhere.

## A page to read, not a copy of the layout

There are two ways to turn a PDF into HTML. Some converters nail every word to its exact spot. That looks like the original and is close to useless for editing, for phones and for screen readers. This one does the opposite: it keeps the order and the meaning of the text and lets the browser arrange it. Lines flow to the width of the screen.

So the fonts, the colours, the columns and the pictures of the PDF are not in the result. If you need the exact look, link to the PDF or show it as a picture.

## Tested with a stock list

Our sample had a title, a line of text and a table with five articles and six columns, one of them with gaps. In the HTML the title was an h1, the first row of the table became the header cells, and the empty cells stayed empty, so that no price slipped into the wrong column.

## How it decides what is what

- Larger or bolder lines than the ordinary text become headings.
- Lines with a bullet or a number in front become list items.
- Text in columns with equal edges becomes a table, with or without drawn lines.
- Web links that work in the PDF work in the page.

These are good guesses, not certainties. A bold sentence can turn up as a heading, and a formula with tall brackets can look like a small table. Look through the page before you publish it.

## Before it goes online

The title of the page comes from the PDF, or from the file name if the PDF has none. The language is written down only when the PDF states it. Add a lang attribute yourself if it is missing, since screen readers choose their voice by it.`,
	features: [
		"Headings, lists, tables and links as proper HTML",
		"One file with its own small style sheet",
		"Keeps empty table cells in place",
		"Preview on the page before you download",
		"Reads two columns one after the other",
		"Takes locked files when you know the password",
	],
	howToUse: {
		name: "How to convert a PDF to HTML",
		steps: [
			{ name: "Choose the PDF", text: "Drop it in the box and type page numbers in Pages if you want only a part." },
			{ name: "Convert", text: "Press Convert to HTML. A preview of the web page appears." },
			{ name: "Check it", text: "Compare headings and tables with the PDF." },
			{ name: "Save or copy", text: "Download the .html file, or copy the code into your own site." },
		],
	},
	faqs: [
		{ question: "Where did the pictures go?", answer: "They are left out. Take them from the PDF with a tool that extracts images and add them with img tags." },
		{ question: "Does it look the same as the PDF?", answer: "No, and it is not meant to. It is a clean page with the same text." },
		{ question: "Can I use it for a scan?", answer: "A scan has no text inside, so the tool stops and says so. Run PDF OCR to Text first." },
		{ question: "Can I paste the code into WordPress?", answer: "Yes. Copy what stands between the body tags into a Custom HTML block; the theme of your site then sets the fonts." },
		{ question: "Will it help the text to be found in a search engine?", answer: "Text in HTML is easier to index and to read on a phone than a PDF. If you keep both online, point to one of them as the main version." },
	],
	seoDescription: "Convert a PDF to a clean HTML page with real headings, lists, tables and links. One self-contained file with preview. Shows what is kept and what is not.",
};
