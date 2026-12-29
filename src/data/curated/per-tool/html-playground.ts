import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Write HTML, CSS and JavaScript in three tabs and see the page below while you type. It is made for trying an idea in a minute: a button, a layout, a small script.

## What happens when you press Run

The three parts are put together into one page and shown in a frame of its own. That frame is separated from this site. Your script cannot read cookies or change the page around it, and an endless loop is the only thing that can really disturb you. Messages from console.log and errors appear under Console with the number of the line, so you do not have to open the developer tools.

The example counts cups of tea. Press One more and the number goes up. It shows how the three parts find each other: the button has an id, and the script asks for that id.

## Files from other sites

By default the page cannot load anything from the web. Allow files from the web opens that door for a library, a font or a picture. Those servers then see your address, as on any website that uses them.

## Taking your work with you

Download .html saves one file with everything inside. It opens in every browser with a double click and can be sent by mail or uploaded to a server. Copy page puts the same text on the clipboard. There is no account and no saved list, so download what you want to keep.

## Limits

One page, no folders and no build step. Import of npm packages, TypeScript and Sass need an editor on your computer or a service with a server. For learning the three languages of the web, you will not miss them for a long time.`,
	features: [
		"HTML, CSS and JavaScript in three tabs with a live page",
		"Console with errors and line numbers",
		"Runs in a separated frame without access to your cookies",
		"Web files only after you allow them",
		"Saves one .html file that works anywhere",
		"Tab key indents, Escape then Tab leaves the box",
	],
	howToUse: {
		name: "How to try out HTML",
		steps: [
			{ name: "Write the markup", text: "Start in the HTML tab, or change the example." },
			{ name: "Add style and script", text: "Use the CSS and JavaScript tabs." },
			{ name: "Run it", text: "Keep Run while I type on, or switch it off and press Run." },
			{ name: "Save", text: "Press Download .html." },
		],
	},
	faqs: [
		{ question: "Do I have to write html and body tags?", answer: "No. The content of the body is enough. A complete page is accepted too." },
		{ question: "Why does my script do nothing?", answer: "Look at the Console. The most common reason is an id that is spelled differently in the HTML." },
		{ question: "Can I use Bootstrap or jQuery?", answer: "Yes. Switch on Allow files from the web and add their link and script tags in the HTML tab." },
		{ question: "Is my code stored on a server?", answer: "No. It stays in the open tab and is gone after closing it." },
	],
	seoDescription: "Try HTML, CSS and JavaScript with a live page and a console. Runs in a separated frame, web files only if you allow them, saved as one .html file.",
};
