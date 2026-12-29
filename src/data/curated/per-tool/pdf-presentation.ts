import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Open a PDF here, press Present full screen, and each page fills the display like a slide. It is a quick way to give a talk from a computer that has no PowerPoint, or to show slides exactly as you exported them, with no fonts or layouts shifting.

Each page is scaled to fit the screen without being cut off. A 16:9 slide fills a 16:9 projector edge to edge. A page of another shape gets black bars, so an upright A4 document shows whole but fairly narrow.

## Keys and clickers

- Next slide: Right arrow, Down arrow, Space, Page Down, or a click or tap on the slide.
- Previous slide: Left arrow, Up arrow or Page Up.
- Home jumps to the first page, End to the last.
- Esc leaves full screen.

Most wireless presenters act as a keyboard and send Page Up and Page Down, so they work as soon as the PDF is open. If keys do nothing, click once on the slide, which puts the keyboard back on it. That click also moves one slide on, so press the back key once.

## Before the audience arrives

Open the file while you still have a connection. Once it is on screen, turning pages needs no network, because the document is read from your own computer and is not uploaded. Then go through every slide once at full screen: pages with large photos can take a moment to draw the first time.

Also check the shape. If your slides are 4:3 and the projector is 16:9, the bars at the sides are normal. Changing that means exporting the slides again in the other format.

## Finding a slide during questions

Leave full screen and press Show controls. You can then type a page number, or search for a word and get a button for every page that contains it. Search only finds real text, so it finds nothing in scanned pages. The controls also hold a rotate button and a zoom list; Fit is the normal setting, and a higher zoom is useful to study one detail on your own screen.

## What a PDF cannot do as a slideshow

Animations, transitions, video, sound and speaker notes are not in the picture. If you built a list that appears point by point, export it so that every step is its own page. Many programs offer that as an option for handouts or PDF export.

There is one screen, with no presenter view: what you see is what the audience sees. Keep notes on paper or on your phone, for example in the Teleprompter tool. Links on the slides are not clickable here, since a click moves to the next page.

If you do not see the Present full screen button, your browser does not let web pages use the whole screen, which is usual on phones. The slides then stay inside the page, so use a computer for a projector.`,
	features: [
		"Scales every page to fit the screen, with nothing cut off",
		"Arrow keys, Space, Page Up, Page Down, Home and End",
		"Works with presenter remotes that send Page Up and Page Down",
		"Slide counter with Prev slide and Next slide buttons",
		"Page jump and text search under Show controls",
		"Opens password-protected PDFs after you type the password",
	],
	howToUse: {
		name: "How to present a PDF full screen",
		steps: [
			{ name: "Open the PDF", text: "Drop it on the box or click to choose it. The first page appears in a preview frame." },
			{ name: "Connect the projector", text: "Move the browser window to the screen the audience will see." },
			{ name: "Press Present full screen", text: "The page fills that screen on a black background." },
			{ name: "Move through the slides", text: "Use the keys, a clicker or a click on the slide. Press Esc when you are done." },
		],
	},
	faqs: [
		{ question: "How do I show a PDF as a slideshow without PowerPoint?", answer: "Any current desktop browser is enough. Open the file here and press Present full screen." },
		{ question: "Does it work offline?", answer: "Once this page and the PDF are open, turning slides needs no connection. Opening the page in the first place does." },
		{ question: "Can it advance slides by itself?", answer: "No, there is no timer. You move each slide by key, clicker or click." },
		{ question: "Why are there black bars around my slides?", answer: "The page and the screen have different shapes, for example 4:3 slides on a 16:9 screen. The bars avoid cutting off or stretching the slide." },
		{ question: "My clicker does nothing. What can I do?", answer: "Click the slide once so the page receives the keys. If that does not help, test the clicker in a text document; it should move the page up and down." },
	],
	seoDescription: "Show a PDF as full-screen slides in your browser with arrow keys, Space or a clicker. Each page is scaled to fit. No animations or speaker notes.",
};
