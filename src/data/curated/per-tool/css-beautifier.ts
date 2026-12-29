import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn compressed CSS into rules you can read: one selector per line, one declaration per line and two spaces of indentation.

## A quick example

main{margin:0 auto;width:min(100%,800px);background:#ffd84d} becomes a block of five lines, and a space appears after the comma in min(100%, 800px). Several selectors before one block are placed below each other, which makes a long list easy to compare.

## Reading a style sheet from another site

The developer tools can show a formatted view, but they do not let you save it. Copy the source here if you want to search it, comment it or compare it with an older version. The names of classes made by build tools, such as .css-1x2y3z, will stay cryptic because nothing in the file explains them.

## What changes and what does not

The order of the rules decides which one wins, so nothing is moved. Values, vendor prefixes and !important stay. Colours keep their digits, though capital letters in hex colours may become small. Comments stay at their place.

Modern CSS is understood: variables, nesting, @layer, @container and @media with ranges. A missing bracket ends the run with a message that names the line.

## After formatting

With the rules below each other you can see things that were hidden before. The same colour in twelve slightly different versions, a selector that stands in three places, or a block of @media rules for a device nobody owns any more. The tool points at none of this, but reading becomes possible.`,
	features: [
		"One declaration per line with two spaces of indentation",
		"Selectors of a group below each other",
		"Keeps order, prefixes, comments and !important",
		"Understands nesting, @layer and container queries",
		"Names the line of a missing bracket",
	],
	howToUse: {
		name: "How to format CSS",
		steps: [
			{ name: "Paste the CSS", text: "Put minified or messy CSS into Input." },
			{ name: "Run it", text: "Press Run CSS Beautifier." },
			{ name: "Search the result", text: "Use the search of your browser or editor to find a class." },
			{ name: "Save", text: "Copy the text or download the file." },
		],
	},
	faqs: [
		{ question: "Can it format SCSS?", answer: "Often it works, because the grammar is close. The code formatter on this site reads SCSS and Less by design." },
		{ question: "Does it remove unused rules?", answer: "No. For that it would need to see every page that uses the file." },
		{ question: "Will the file get larger?", answer: "Yes, by the added spaces and line breaks. Upload the minified version and keep this one for reading." },
		{ question: "Does it sort the properties?", answer: "No, the order can matter. margin-left after margin gives a different result than before it." },
	],
	seoDescription: "Format minified CSS into readable rules. Keeps order, prefixes and comments, understands nesting and @layer, and names the line of a missing bracket.",
};
