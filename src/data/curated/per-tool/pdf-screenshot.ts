import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Open a PDF, drag a frame over the part you want and save it as a PNG picture. The picture is drawn again from the PDF at the resolution you choose, so text and lines stay sharp when you enlarge them or put them on a slide.

A normal screenshot copies the dots on your screen. If the page is shown small, the letters in the picture are small and blurred too, however good the PDF is. Here the size on screen does not matter.

## An example with numbers

On an A4 page we dragged a frame around one line of text, about 324 points wide and 175 high, which is 114 × 62 mm on paper. At the default of 220 DPI the PNG came out at 991 × 534 pixels, and the text stayed crisp down to single letters. The same frame gives 649 × 349 pixels at 144 DPI and 1,351 × 728 at 300 DPI. The line under the page preview shows the size before you take the picture.

## Which resolution to choose

- Screen, 144 DPI: chat, email and web pages. Small files.
- Sharp, 220 DPI: slides, documents and high-density displays.
- Print, 300 DPI: anything that ends up on paper at its original size.
- Large print, 600 DPI: a small detail that will be blown up, such as a diagram on a poster.

More dots do not improve a scan. If the page is itself a picture of 150 DPI, higher settings only make the file bigger.

## Frame or whole page

Drag with the mouse or a finger. The frame can be moved and its corner pulled to change the size. Place a frame puts one in the middle of the page if dragging is awkward, for instance when you work with the keyboard. Without any frame the whole page is saved.

The picture takes one page at a time. To turn every page into an image, PDF to PNG is the better choice.

## Copy or download

Copy image puts the PNG on the clipboard, ready for a chat or a document. A browser that forbids it says so, and Download PNG always works. The file is named after the PDF and the page.

## What to expect

Highlights are included as you see them in a reader. A very large page at 600 DPI can exceed what a browser can draw; you are then asked to choose a lower resolution. Text in the picture is no longer text, so it cannot be selected. If you want the words, copy them from the PDF or run the picture through Image OCR.`,
	features: [
		"Drag a frame with mouse or finger, move and resize it",
		"Four resolutions from 144 to 600 DPI, with the pixel size shown before you start",
		"Picture drawn from the PDF itself, not copied from the screen",
		"Copy to the clipboard or download as PNG",
		"Works on protected PDFs once you enter the password",
	],
	howToUse: {
		name: "How to take a screenshot of part of a PDF",
		steps: [
			{ name: "Choose the PDF", text: "Drop it on the PDF file box and turn to the page with the arrows under the preview." },
			{ name: "Drag a frame", text: "Pull it over the table, figure or paragraph. Whole page removes the frame again." },
			{ name: "Set the Resolution", text: "Check the size in pixels beside it." },
			{ name: "Press Take screenshot", text: "Then use Copy image or Download PNG." },
		],
	},
	faqs: [
		{ question: "Why is this sharper than a normal screenshot?", answer: "Because the part you framed is drawn again at 144 to 600 DPI. A screenshot has only the dots your screen shows at that moment." },
		{ question: "Can I take a screenshot of a whole PDF page?", answer: "Yes. Leave out the frame and press Take screenshot. An A4 page at 220 DPI gives about 1,819 × 2,573 pixels." },
		{ question: "Is a PNG better than a JPG here?", answer: "For text and line drawings, yes, because PNG keeps edges clean. For a page full of photos a JPG is smaller, and an image converter makes one from the PNG." },
		{ question: "Can I capture several areas at once?", answer: "No, one frame at a time. Move the frame and take the next picture; the PDF stays open." },
		{ question: "Is the PDF changed?", answer: "No. You get a separate picture, and the document stays as it is." },
	],
	seoDescription: "Drag a frame over part of a PDF page and save it as a sharp PNG at 144 to 600 DPI, or copy it. One page at a time; the text becomes a picture.",
};
