import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert a CSV into an HTML table with a real head and body. You get the bare table for your own page, or a complete page with borders that you can open and print.

## The code

<table>, <thead> with <th scope="col"> for each heading, and <tbody> with one <tr> for each row. scope tells screen readers which heading belongs to a cell, so a blind reader hears "quantity, 12" and not only "12". Many converters leave it out.

Signs such as <, > and & in your data are written as entities. A cell with <script> in it is shown as text and never runs.

## Bare table or full page

The bare table has no style. On your own site it takes over the fonts and colours of your style sheet, which is mostly what you want. In WordPress, add a Custom HTML block and paste it there.

With Write a complete page with borders you get a document with a title, a character set and simple lines. That is handy for a report in the browser: open it, press Ctrl and P, and print it or save it as PDF. The preview below the code shows how it looks.

## Wide tables on a phone

A table with many columns runs off a small screen. Put it into <div style="overflow-x:auto">…</div>, and it can be scrolled sideways while the rest of the page stays still.

For more than a few thousand rows, a page gets heavy. Offer the CSV for download in that case and show only the first part.`,
	features: [
		"Head with scope for screen readers",
		"Escapes HTML signs in the data",
		"Bare table or complete page",
		"Preview below the code",
		"Finds the separator by itself",
	],
	howToUse: {
		name: "How to convert CSV to an HTML table",
		steps: [
			{ name: "Add the data", text: "Open a CSV file or paste the rows." },
			{ name: "Choose the form", text: "Switch on the complete page if you want to open or print it directly." },
			{ name: "Run it", text: "Press Run CSV to HTML and look at the preview." },
			{ name: "Use the code", text: "Copy it into your page or save table.html." },
		],
	},
	faqs: [
		{ question: "Are links in cells clickable?", answer: "No. An address is written as text." },
		{ question: "Can I sort the table by clicking?", answer: "Not without a script. HTML has no sorting of its own." },
		{ question: "Can I put it into an email?", answer: "Yes, but mail programs ignore style sheets in many cases, so use the version without styles and set borders in the mail program." },
		{ question: "Does an empty cell stay?", answer: "Yes, as an empty <td>, so the columns stay in line." },
	],
	seoDescription: "Convert CSV to an HTML table with thead, tbody and scope for screen readers. Escapes your data and can write a complete page with borders.",
};
