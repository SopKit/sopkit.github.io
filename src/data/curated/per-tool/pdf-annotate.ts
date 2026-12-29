import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Mark up a PDF with a highlighter, underlines, strike-outs, notes, a pen and boxes. The marks are saved as real PDF comments. Whoever opens the file in Acrobat Reader or another full PDF reader sees them in the comment list with your name, and can answer or delete them. The page below the marks is not changed.

## The six marks

- Highlight, Underline and Strike out snap to the text. Drag straight across a line, or down over several, and each line gets its own clean mark.
- Note puts a small speech bubble on the page. Its text opens with a click.
- Pen draws freely, for circles, arrows and short handwriting.
- Box draws a frame.

Each mark can have a comment. Select it and type in the field above the page.

## What happens with scans

A scan is a photo, so there are no lines to snap to. The marker then colors the area you drag. A flat stroke becomes a band 12 points high, about the height of one line. If you want proper line marks on a scan, run text recognition on it first.

## Checked on awkward pages

We put boxes, notes and pen lines on pages stored at 90, 180 and 270 degrees and on cropped pages. In the saved file, each mark was at the same place as on the screen. The note bubbles stood upright, since readers never turn that kind of mark with the page.

## Comments or fixed marks?

Because they are comments, your reader can hide or remove them. That is what you want in a review. It is wrong for a final copy, where the marks should be visible to everyone, also in viewers that ignore comments. For that, save the file here and then run it through the flatten tool, which draws the marks into the page.

A strike-out shows that words should go. It does not take them out, and it hides nothing.`,
	features: [
		"Highlight, underline and strike out follow the lines of text",
		"Notes and comments in any language, with your name if you like",
		"Pen with free width and color, for mouse, finger or stylus",
		"Marks can be moved, recolored and removed until you save",
		"Saved as standard comments that other PDF programs can edit",
		"Works on scans, rotated pages and cropped pages",
	],
	howToUse: {
		name: "How to annotate a PDF",
		steps: [
			{ name: "Open the PDF", text: "Drop the file. The first page appears with the marking tabs above it." },
			{ name: "Choose a mark", text: "Click Highlight, Underline, Strike out, Note, Pen or Box, and change the color if you want." },
			{ name: "Mark the page", text: "Drag over text, click for a note, or draw. Type a comment while the mark is selected." },
			{ name: "Add your name", text: "Fill in Your name if several people comment on the same file." },
			{ name: "Save", text: "Press Save annotated PDF and send the new file." },
		],
	},
	faqs: [
		{ question: "Can the other person see my highlights?", answer: "Yes, in all common viewers. Notes need a reader that can open comments; some phone apps show only the bubble." },
		{ question: "Why does my highlight cover more than I dragged?", answer: "It fits itself to the height of the line. Its left and right ends stay where you dragged." },
		{ question: "Can I edit comments that are already in the PDF?", answer: "Not here. They stay in the file unchanged. Use a remover to delete them, or a full PDF reader to edit them." },
		{ question: "How do I get a list of all comments?", answer: "The export tool for PDF annotations writes them to a file, with page and author." },
		{ question: "How do I undo a mark?", answer: "Click it and press Delete, or use Remove selected. For a pen line, switch to another tab first." },
		{ question: "Is a strike-out safe for private text?", answer: "No. The words can still be read and copied. Redact them instead." },
	],
	seoDescription: "Highlight, underline, strike out, draw and add notes to a PDF. Marks snap to text lines and are saved as real comments others can answer or delete.",
};
