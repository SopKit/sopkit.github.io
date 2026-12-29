import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Cropping a PDF sets a smaller window on the page. It removes wide margins before you read on a tablet, cuts scanner shadows from the edges, or takes the empty half off a shipping label.

## Three ways to set the frame

- Trim white edges looks for the first ink from each side and puts the frame around it.
- Drag over the page picture to draw the frame yourself.
- Type millimetres in Left, Top, Right and Bottom, which is best when several files need the same cut.

All three fill in the same numbers, so you can start with the automatic frame and add a little space by hand.

## A worked example

We opened a four-page A4 report and pressed Trim white edges. It suggested 22.4 mm on the left, 23.7 at the top, 22.9 on the right and 28.4 at the bottom. After Crop PDF the page measured 467 by 694 points instead of 595 by 842. On a 10-inch screen, that text appears about a quarter larger.

## Same frame or a new one for each page

Normally the frame you see is used on all chosen pages, which keeps the text at the same place when you turn the pages. If the pages differ, as in a pile of mixed scans, switch on the option to find the white edges on every page by itself. The pages will then have different sizes.

Sides are always meant as you see them. On a page that is stored sideways, Left is the left edge on the screen. We checked this with pages turned in all directions.

## Important: hidden is not deleted

A crop in a PDF hides what is outside the frame. It does not erase it, and a PDF editor can open the frame again. The file size hardly changes for the same reason. That is useful if you cut too much, but dangerous if you want to get rid of a name in the margin. For that, use a redaction tool, or crop and then save the pages as pictures.`,
	features: [
		"Finds white margins by itself",
		"Frame can be dragged on the page or typed in millimetres",
		"One frame for all pages, or a separate one for each",
		"Works as seen on rotated pages and on pages with an earlier crop",
		"Text stays selectable, and nothing is compressed again",
	],
	howToUse: {
		name: "How to crop a PDF",
		steps: [
			{ name: "Open the PDF", text: "Drop it on the page and go to a typical page with the arrows." },
			{ name: "Set the frame", text: "Press Trim white edges, drag a frame, or type the millimetres to cut." },
			{ name: "Choose the pages", text: "Leave Pages to crop empty for all, or write 1, 3-5." },
			{ name: "Crop", text: "Press Crop PDF, check a few pages in the preview, and download." },
		],
	},
	faqs: [
		{ question: "Can someone see the part I cropped?", answer: "Yes, with a PDF editor. The part is hidden, not deleted. Redact it if it is private." },
		{ question: "Why is the file not smaller after cropping?", answer: "The whole page is still stored. Only the visible window has changed. To shrink the file, use a compressor." },
		{ question: "How do I undo a crop?", answer: "Go back to your original file, or widen the frame in a PDF editor." },
		{ question: "Trim white edges leaves a wide border on my scan. Why?", answer: "A dark line or a speck near the edge counts as ink. Drag the frame past it by hand." },
		{ question: "Can I crop to an exact size?", answer: "Yes. Type what to cut on each side. To get from A4 to A5 upright, cut 62 mm in the width and 87 mm in the height in total." },
		{ question: "Does cropping change the print size?", answer: "The printed page gets the new size. Choose \"actual size\" in the print window if it should not be scaled up to the paper." },
	],
	seoDescription: "Crop PDF margins by dragging a frame, typing millimetres or trimming white edges automatically. Works on all pages or a few, with text kept selectable.",
};
