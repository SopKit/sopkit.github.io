import type { ManualToolContent } from "../../tool-manual-content";

// Checked against src/lib/diagram/mermaid.ts, MermaidEditorTool.tsx and DiagramRendererClient.tsx (Mermaid 12.4.1). Every type named here was drawn.
export const content: ManualToolContent = {
	whatItIs: `Type Mermaid code on the left and see the diagram on the right, then save it as SVG or PNG. Flowcharts, sequence, class, state and entity relationship diagrams, Gantt charts and more than a dozen other kinds are supported.

Mermaid is an open source language that turns a few lines of text into a diagram. GitHub, GitLab, Notion and Obsidian draw it as well, so you can write a diagram here and paste the code into a README. This page uses the Mermaid library, but it is not the editor of the Mermaid project.

## Five lines, one flowchart

The first example reads:

flowchart TD
A[Order arrives] --> B{In stock?}
B -->|Yes| C[Pack the box]
B -->|No| D[Order from supplier]
D --> C
C --> E([Ship])

TD means top down; LR would go from left to right. Square brackets make a box, curly ones a decision, and the text between the bars labels an arrow. A letter such as A is only the name of a box, so the second mention of C points to the box that is already there.

## When it does not draw

The most common mistakes:

- The first line is missing. It has to name the kind of diagram, for example sequenceDiagram or erDiagram.
- A label contains brackets or quotes. Put such text in double quotes: A["Total (net)"].
- A box is called end, a word that Mermaid reserves. Write End or put it into a label.
- A bracket was opened and not closed.

The editor names the line and jumps to it when you press Go to line. Until the code is right again, the last working diagram stays visible.

## What is left out

A settings block at the top, an init directive, and lines that start with click are skipped, and a note says so. They could load outside addresses or run code, and links have no meaning in a picture. Choose the look with Theme instead.

HTML tags in labels, other than a line break, appear as plain text. Extra diagram kinds that need a separate add-on, such as ZenUML, do not work here.

## SVG or PNG

SVG stays sharp in any size and suits websites and documentation. PNG is the safe choice for Word, slides and chats. At 2× or 3× it still looks clean on a high-resolution screen.

Your code is drawn in this browser tab. Even Make a link sends nothing: the whole diagram is packed into the part of the address after the # sign, which browsers do not pass on to the server. Anyone who gets the link can read the diagram.`,
	features: [
		"Live preview that redraws shortly after you stop typing",
		"Eleven examples to start from, one for each common diagram kind",
		"Error message with the line number and a button that takes you there",
		"SVG and PNG download, up to four times the size, on white or transparent",
		"Four themes, including a dark one",
		"Copy for Markdown, .mmd files and a link that contains the diagram",
	],
	howToUse: {
		name: "How to draw a Mermaid diagram",
		steps: [
			{ name: "Start", text: "Choose a kind under Start from an example, or paste your own text into Mermaid code." },
			{ name: "Draw", text: "Press Draw the diagram or start typing. The first drawing takes a moment, because the library is loaded then." },
			{ name: "Correct", text: "If a message appears, press Go to line and fix the marked line." },
			{ name: "Set the look", text: "Choose Theme and Background, and set PNG size." },
			{ name: "Save", text: "Press Download SVG, Download PNG, or Copy for Markdown for a README." },
		],
	},
	faqs: [
		{ question: "How do I put a Mermaid diagram on GitHub?", answer: "Use Copy for Markdown and paste the result into a README, issue or pull request. GitHub draws every code block that is marked mermaid." },
		{ question: "How do I make a line break in a label?", answer: "Write <br> where the new line should begin, for example A[First line<br>second line]." },
		{ question: "Can I change the color of one box?", answer: "Yes, with a style line such as style A fill:#fde68a,stroke:#92400e, or with classDef for several boxes." },
		{ question: "Is my diagram stored somewhere?", answer: "Only in this browser, so that it is still there after a reload. Clear the field or the site data to remove it." },
		{ question: "How large can a diagram be?", answer: "Up to 25,000 characters. Long before that, a diagram gets hard to read, and two smaller ones explain more." },
		{ question: "Why does it look different on GitHub?", answer: "Every site runs its own version of Mermaid with its own theme and fonts. The arrows and boxes are the same, but places and widths can shift." },
	],
	seoDescription: "Write Mermaid code and see the diagram live. Flowchart, sequence, class, ER, Gantt and more, with clear errors, SVG and PNG download and share links.",
};
