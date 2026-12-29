import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a piece of code into a picture for a slide, a post or a chat. The code is shown in a window with line numbers and colours, and you get it as a sharp PNG.

## Colours

The tool finds out by itself whether you pasted JavaScript, TypeScript, Python, Java, C, C#, Go, HTML, CSS, JSON, SQL or a shell command, and colours words, texts, numbers and comments. If it guesses wrong with a short snippet, choose the language under Colours for. It reads the code roughly and does not check it, so code with mistakes can be shown as well, which is useful for teaching.

Midnight has a dark window, Paper a light one. On a white slide, Paper prints better. In a social feed, the dark one stands out more.

## Making it readable

A post on a phone shows about 400 pixels in width. Lines with more than 50 or 60 characters become tiny there. Break long lines, remove what does not belong to your point, and show ten lines rather than forty. The scale of 2 gives the picture twice the pixels, which keeps the edges sharp on modern screens.

## Text in a picture

Nobody can copy code out of a picture, search engines do not read it well, and screen readers do not read it at all. Add the code as text or a link next to it, and write an alt text such as "Python function that calculates the area of a circle". In documentation and in questions on forums, always use text.

Before you publish, look for passwords, keys and names of internal servers in the snippet.`,
	features: [
		"Colours for the common languages, found automatically",
		"Dark and light window",
		"Line numbers and a title line",
		"PNG in one or two times the size",
		"Up to 200 lines",
	],
	howToUse: {
		name: "How to turn code into an image",
		steps: [
			{ name: "Paste the code", text: "Keep it short, ten to twenty lines." },
			{ name: "Set the title", text: "A file name such as area.py tells people the language." },
			{ name: "Choose the look", text: "Pick Midnight or Paper, and the language if needed." },
			{ name: "Run and save", text: "Press Run Code to Image and download code.png." },
		],
	},
	faqs: [
		{ question: "Which font is used?", answer: "The monospaced font of your device." },
		{ question: "Can I switch off the line numbers?", answer: "Not at present." },
		{ question: "Is the background transparent?", answer: "No, it has a colour that fits the window." },
		{ question: "How wide is the picture?", answer: "As wide as your longest line." },
	],
	seoDescription: "Turn code into a PNG with syntax colours, line numbers and a window frame. Detects JavaScript, Python, HTML, SQL and more, in a dark or light style.",
};
