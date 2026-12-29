import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert HTML into Markdown: headings, bold text, links, lists, tables, pictures and code blocks. <h1>Release notes</h1> becomes # Release notes, and a table becomes rows with pipes.

## What to paste

HTML code and not the visible text. In a browser, right-click the part you want, choose Inspect, then right-click the element and choose Copy, Copy outerHTML. That gives you an article without the menu and the footer. An export from WordPress or a mail in HTML works too.

## What is kept and what is lost

Markdown has far fewer means than HTML. Colours, columns, buttons and forms have no equivalent and are reduced to their text. Scripts, style blocks and frames are removed completely.

- Links and pictures keep their address. A relative one such as /guide stays relative, and you have to add the site in front of it
- <del> becomes ~~text~~, as on GitHub
- A code block keeps its language: <pre><code class="language-js"> becomes a fence with js
- Merged table cells are divided, because Markdown tables have no merged cells
- An <h1> stays a first-level heading. If your system adds the title itself, delete it

## Backslashes in the result

"5 * 3 * 2" is written as 5 \\* 3 \\* 2. That is right. Without the backslashes, Markdown would read the asterisks as italic. They vanish as soon as the text is displayed.

## Afterwards

Look at links without text, which come from icons, and at empty headings. Then run the Markdown formatter if several people should work on the file.`,
	features: [
		"Headings, lists, links, pictures, code blocks and quotes",
		"Tables in GitHub style",
		"Language of code blocks is kept",
		"Scripts, styles and frames are removed",
		"Signs that would be misread get a backslash",
	],
	howToUse: {
		name: "How to convert HTML to Markdown",
		steps: [
			{ name: "Copy the HTML", text: "Use Copy outerHTML in the developer tools for a part of a page." },
			{ name: "Paste it", text: "Put the code into Input." },
			{ name: "Run it", text: "Press Run HTML to Markdown." },
			{ name: "Check the links", text: "Complete relative addresses, then copy or save result.md." },
		],
	},
	faqs: [
		{ question: "Can I enter a web address?", answer: "No. The browser does not let one site read another, so paste the code." },
		{ question: "Does it convert a Word document?", answer: "Save it as a filtered web page first and paste that HTML. A lot of formatting from Word will be dropped, which is mostly welcome." },
		{ question: "Why did my table stay HTML or fall apart?", answer: "Tables used for layout, with other tables inside, have no Markdown form." },
		{ question: "Can I go back to HTML?", answer: "Yes, with the Markdown to HTML converter." },
	],
	seoDescription: "Convert HTML to Markdown with tables, code blocks, links and pictures. Removes scripts and styles and escapes signs that Markdown would misread.",
};
