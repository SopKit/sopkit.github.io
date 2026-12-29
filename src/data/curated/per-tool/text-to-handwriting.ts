import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste typed text and get it as handwriting on an A4 page, ready to save as a PDF or a picture. You choose the hand, the paper, the ink and the size, and long text flows on to as many pages as it needs.

## Eight hands to choose from

Caveat is a quick, slanted note hand and the one shown first. Patrick Hand and Indie Flower are printed letters that stay easy to read. Homemade Apple and Cedarville Cursive are joined, like school cursive. Sacramento is a thin script that suits a card or a title better than a full page. Kalam covers Hindi as well as English, so a line such as मेरा नाम राम है keeps the same pen as the rest of the page.

If a letter is missing from the chosen hand, the tool says which one. It then uses a font of your device for it, and that shows.

## Paper and spacing

- Lined with a margin looks like a school notebook: blue rules and a red line on the left
- Lined drops the margin and gives more room for each line
- Squared draws two squares for every line of writing
- Plain is white paper

Line spacing is given in millimetres because the page is a real A4 sheet. At 9 mm, the start value, a page with a margin holds 29 lines. The letter size is a share of that spacing. About 85% fills a line well without touching the next one, and thin hands such as Sacramento can go above 100%.

## Why it does not look like a font

Two things give a handwriting font away: every line starts at exactly the same point, and equal words are exact copies. Slightly uneven moves each word by a fraction of a millimetre and tilts it a little. The letters themselves still come from a font, so two letters e in one word are the same shape. From a normal reading distance it passes for neat writing. A close look will tell.

## What to know before you hand it in

Many schools ask for handwritten work so that students practise writing or cannot paste. A generated page breaks that rule, and teachers know these fonts. Good uses are notes for yourself, invitations, props, worksheets for children and mock-ups.

Printing works best from the PDF at 100% scale: then the lines keep their distance in millimetres. The PNG is 1240 by 1754 pixels, which is 150 dots per inch on A4.`,
	features: [
		"Eight handwriting fonts, one of them for Hindi and English",
		"Lined, squared or plain A4 paper with spacing in millimetres",
		"Long text is divided into pages, with one PDF for all of them",
		"PNG of a single page at 1240 by 1754 pixels",
		"Small shifts for each word, which can be switched off",
		"Names the letters that a font does not have",
	],
	howToUse: {
		name: "How to turn text into handwriting",
		steps: [
			{ name: "Enter the text", text: "Type or paste it into Your text. A blank line stays a blank line on the paper." },
			{ name: "Choose pen and paper", text: "Pick the Handwriting, the Paper and the Ink." },
			{ name: "Set the size", text: "Move Line spacing first, then Letter size until the words sit well between the lines." },
			{ name: "Check the pages", text: "Use the arrows above the page if the text is longer than one sheet." },
			{ name: "Save", text: "Download the PDF for printing, or the PNG for a message or a slide." },
		],
	},
	faqs: [
		{ question: "Can I use my own handwriting?", answer: "No. The tool uses ready-made fonts. A font of your own hand has to be drawn first in a font program." },
		{ question: "Which font works for Hindi?", answer: "Kalam. The other seven have no Devanagari letters, and the tool then falls back to a font of your device." },
		{ question: "Can I print it on paper that is already lined?", answer: "Choose Plain and match the line spacing to your paper. The first line sits 30 mm below the top edge." },
		{ question: "Is my text sent to Google with the fonts?", answer: "No. The font files come from Google Fonts, so Google sees that the page asked for them, but the text stays in the browser." },
		{ question: "How many pages can it make?", answer: "There is no fixed limit. Each page of the PDF is a picture of about half a megabyte, so very long texts make large files." },
	],
	seoDescription: "Turn typed text into handwriting on lined, squared or plain A4 paper. Eight hands including Hindi, five inks, page breaks, and PDF or PNG download.",
};
