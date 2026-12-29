import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Invert the colors of a PDF to read it light on dark, or change brightness and contrast to rescue a faint or grayish scan. Choose the file, pick a color effect and press Change colors. You get a new PDF, so the look stays with the file and does not depend on a viewer setting.

## Inverting for dark reading

Every color becomes its opposite: white paper turns black, black text turns white, red turns cyan, blue turns yellow. The text can still be selected and links keep working, because the change is added as a layer and the page is not redrawn. A 9-page document grew from 5 KB to 7 KB.

Photos are inverted along with everything else and look like film negatives. If only a few pages carry photos, leave them out: write the other pages in Pages to change, for example 1-4, 7-12. Pages that are not listed are copied unchanged.

## Repairing a pale scan

Brightness makes the whole page lighter or darker. Contrast pushes light tones towards white and dark tones towards black. Both start at 100%, which means no change. The order matters: brightness is applied first.

For a document with weak pencil or toner, lower the brightness a little and raise the contrast. We measured 80% and 200% on a test page, with 0 as black and 255 as white:

- white paper stayed at 255
- light gray 215 stayed at 216
- medium gray 170 fell to 144
- darker gray 120 fell to 64
- dark gray 60 became full black

So the writing gets darker and the paper does not. If the paper itself is gray or yellowish, go the other way: 110% brightness and 200% contrast turned the 215 into pure white and kept the 60 almost black (4). Raising the contrast alone is a common mistake, since it makes strokes lighter than middle gray paler still.

## Text or pictures

Changing brightness or contrast cannot be done as a layer. The chosen pages are drawn at 150 DPI, changed and saved as pictures, so their text can no longer be selected, links stop working and the file gets bigger. For a scan that is no loss unless it had been through OCR. Raise the Picture resolution to 200 or 300 DPI if small letters look rough.

With "Keep text selectable" switched off, inverting and grayscale use pictures too. Do that if some app shows the inverted file in its old colors, which can happen in simple viewers that ignore PDF blend modes.

## For printing

Do not print an inverted document: a black page takes a great deal of ink or toner. Keep the original for paper. For ink saving there is a separate PDF grayscale tool with more choices for print work.`,
	features: [
		"Inverts pages for reading on a dark background and keeps the text selectable",
		"Brightness from 0 to 200% and contrast from 0 to 300%",
		"Changes only the pages you list and copies the others as they are",
		"Grayscale as a third effect, also for single pages",
		"Resolution setting for pages that have to become pictures",
		"Tells you after each run whether the text is still selectable",
	],
	howToUse: {
		name: "How to invert or adjust PDF colors",
		steps: [
			{ name: "Choose the PDF", text: "Drop it on the PDF file area and type the password if the file needs one." },
			{ name: "Pick the effect", text: "Under Color effect, choose Invert colors, Brightness and contrast, or Grayscale. List the Pages to change if it should not be all of them." },
			{ name: "Set the values", text: "For a pale scan, start with Brightness 80 and Contrast 200. Leave both at 100 when you invert." },
			{ name: "Run and compare", text: "Press Change colors, read the note about the text, and open the new PDF next to the old one." },
		],
	},
	faqs: [
		{ question: "How do I make a PDF dark mode?", answer: "Choose Invert colors and press Change colors. White pages become black with white text, in every viewer that supports PDF blend modes." },
		{ question: "Can I invert a PDF but keep the photos normal?", answer: "Only page by page. Leave pages with photos out of Pages to change; a photo on an inverted page is inverted as well." },
		{ question: "How do I make faint text darker?", answer: "Use Brightness and contrast with about 80% brightness and 200% contrast. Lower the brightness further if the writing is still too light." },
		{ question: "Why is the file so much bigger afterwards?", answer: "The pages were saved as pictures. That always happens with brightness and contrast. A lower Picture resolution makes the file smaller." },
		{ question: "Does it work with a locked PDF?", answer: "If you know the password, switch off Keep text selectable and type it in Open password. The result is an unprotected PDF with pages as pictures." },
	],
	seoDescription: "Invert PDF colors for dark reading with selectable text, or raise the contrast of a faint scan. Choose the pages; brightness edits become images.",
};
