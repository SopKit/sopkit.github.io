import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Change CSS and watch a small page change with it. The tool opens on the CSS tab, with a card that has a heading, a text and a button, so there is something to style from the first second.

## Try one property at a time

Change border-radius from 12px to 40px and the corners of the card follow at once. That is the best way to learn a property: change it, look, change it back. Good candidates for a start are display: flex with gap, box-shadow, transition with :hover, and clamp() for a font size that grows with the window.

If a line has no effect, look for one of three reasons. A semicolon is missing in the line above. A stronger selector wins, for example #card against .card. Or the property does not apply to that element, as with width on an inline element. The HTML tab shows which classes exist, and you can write your own markup there.

## Testing for phones

The preview is as wide as this page. Make the browser window narrow to see your @media rules at work. Container queries react to the box around an element and can be tried in the same way.

The page in the frame starts with the plain styles of the browser: Times as a font, 8 pixels of margin. Many sites reset these first. If your result looks different on your own site, this is the first thing to compare.

## Bring it into a project

Copy the rules, or save the whole page with Download .html. Class names like .card are used by many frameworks. Rename them before you paste them into a large site.`,
	features: [
		"Opens with a styled example, ready to change",
		"Result appears while you type",
		"HTML and JavaScript tabs for your own markup",
		"Works with grid, nesting, container queries and variables, as far as your browser supports them",
		"Saves the page as one file",
	],
	howToUse: {
		name: "How to test CSS",
		steps: [
			{ name: "Change a value", text: "Edit a line in the CSS tab and look at the preview." },
			{ name: "Bring your own markup", text: "Replace the example in the HTML tab." },
			{ name: "Narrow the window", text: "Check how the layout behaves on a small screen." },
			{ name: "Keep it", text: "Copy the rules or download the page." },
		],
	},
	faqs: [
		{ question: "Does it support Sass?", answer: "No. Browsers read plain CSS, which has variables and nesting of its own today." },
		{ question: "Why does my font not load?", answer: "Files from other sites are blocked until you switch on Allow files from the web." },
		{ question: "Can I use Tailwind classes?", answer: "Only with Allow files from the web and the script for the browser in your HTML. Tailwind recommends it for tests and not for real sites." },
		{ question: "Can I share the result as a link?", answer: "No. Download the file and send that." },
	],
	seoDescription: "Edit CSS and see a page change live. Comes with a card to style, tabs for your own HTML and JavaScript, and a download as one file.",
};
