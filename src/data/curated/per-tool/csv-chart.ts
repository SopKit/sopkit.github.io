import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Draw a chart from two columns of a CSV: bars, a line, a pie, a scatter plot or a histogram. You get it as a PNG for a document and as an SVG that stays sharp at any size.

## Which chart fits

- Bar: compare amounts by name, such as sales by city
- Line: a development over time. The rows must be in the right order, since the tool does not sort them
- Pie: parts of one whole, up to about six. Beyond that, bars are easier to read
- Scatter: two number columns, to see whether they go together, for example price and weight
- Histogram: how the values of one column are spread

Enter the names of the columns as they stand in the first row. For the sample they are name and quantity. The number column may hold amounts with commas for thousands. Rows without a number are left out, and a line below the chart says how many.

## Limits

One number column at a time, so there is no legend and no second line. A bar chart shows the first 100 rows, since more bars than that cannot be told apart, and line and scatter charts show the first 5,000. If you have more, group the data first with the pivot tool: sums per month tell more than ten thousand single sales.

The axis of a bar chart starts at zero. That is on purpose. Bars that begin at 95 make a difference of two percent look like a landslide.

SVG files can be opened in Inkscape, Figma or Illustrator, where you can change colours and fonts.`,
	features: [
		"Five kinds of chart",
		"PNG and SVG download",
		"Reads amounts with separators and decimal commas",
		"Tells you how many rows were left out",
		"Bars always start at zero",
	],
	howToUse: {
		name: "How to make a chart from a CSV",
		steps: [
			{ name: "Open the file", text: "Or paste the rows with their header." },
			{ name: "Choose the kind", text: "Set Chart to Bar, Line, Pie, Scatter or Histogram." },
			{ name: "Name the columns", text: "Fill in the label column and the number column." },
			{ name: "Run it", text: "Press Run CSV Chart and save the picture." },
		],
	},
	faqs: [
		{ question: "Can I change the colours?", answer: "Not here. Open the SVG in a drawing program." },
		{ question: "Why does it say the column holds text?", answer: "One of its cells has digits and is still no number, such as 12 kg. The CSV analyser helps to find it." },
		{ question: "Can I plot several columns?", answer: "Not in one chart. For that, use a spreadsheet." },
		{ question: "Can negative numbers be drawn?", answer: "Yes in bars, lines and scatter charts. A pie cannot show them." },
	],
	seoDescription: "Make a bar, line, pie or scatter chart or a histogram from a CSV file. Choose two columns and download the result as PNG or SVG.",
};
