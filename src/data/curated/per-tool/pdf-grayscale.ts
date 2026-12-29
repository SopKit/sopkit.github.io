import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert a color PDF to grayscale here in one of two ways: keep the text and links and let the page be shown in gray, or turn every page into a gray picture with no color left in the file. Which one is right depends on why you need it.

## Keep the text

This is the default. A gray layer is added to each page, and every PDF viewer that supports blending, including the common ones, then draws the page in shades of gray. Text can still be selected and searched, lines stay sharp, and the file grows by only a few hundred bytes per page. A 4-page report with two photos stayed at 62 KB.

The catch: the original color values are still in the file, underneath. That is fine for reading, archiving and most printing. It is not enough when a print shop or an upload portal inspects the file for color.

## Pages as pictures

Each page is drawn at the resolution you choose, converted and stored as an image. Nothing colored remains. The price is that text can no longer be selected, links stop working and the file is usually larger. The same report became about 200 KB at 150 DPI. Photo pages and scans may be saved as JPEG when that is much smaller.

- 100 DPI: small files for reading on a phone
- 150 DPI: screens and drafts
- 200 DPI: normal office prints
- 300 DPI: small type and fine lines

## Saving color ink

A gray page can still use color ink. Many printers mix gray from cyan, magenta and yellow unless told otherwise. We checked this with Ghostscript, a program that calculates ink coverage: gray boxes kept with the first method used all four inks, while text pages converted to pictures used black only. To be sure, also choose "Black and white" or "Grayscale" in the print dialog. If your copy shop charges by color page, use the second method.

## How dark a color becomes

The gray follows how bright a color looks to the eye, with green counting most and blue least. Pure red becomes a dark gray (77 on a scale from 0 for black to 255 for white), pure green a medium one (150) and pure blue almost black (28). Two colors that are easy to tell apart, such as a red and a green line in a chart, can end up nearly the same. Look at charts before you print a hundred copies, and label the lines if necessary.

Grayscale is not the same as pure black and white, where every dot is either black or white, as in a fax. That is not offered here, because photos and soft shadows would be ruined.`,
	features: [
		"Method that keeps text, links and sharp lines, with almost no change in file size",
		"Method that removes every color by saving pages as gray pictures",
		"100, 150, 200 or 300 DPI for the picture method",
		"Keeps the page size and the direction of each page",
		"Shows the finished pages and the file size before and after",
		"Includes form entries and comments, which would otherwise stay in color",
	],
	howToUse: {
		name: "How to convert a PDF to grayscale",
		steps: [
			{ name: "Choose the PDF", text: "Drop it on the PDF file area." },
			{ name: "Pick a method", text: "Keep the text is selected. Switch to Pages as pictures if no color may remain in the file, and set the Resolution." },
			{ name: "Convert", text: "Press Convert to grayscale. With pictures, the button counts the pages and Cancel stops the job." },
			{ name: "Check and save", text: "Go through the preview, compare the file sizes and press Download PDF." },
		],
	},
	faqs: [
		{ question: "Will a grayscale PDF be smaller?", answer: "Not here. The first method keeps the size, and the second often makes text documents larger. Use a PDF compressor if the size is the problem." },
		{ question: "Can I turn the gray PDF back into color?", answer: "Do not count on it. Keep the original, which is not changed." },
		{ question: "Can I just print in black and white instead?", answer: "Yes. If the PDF is only for your own printer, the grayscale setting in the print dialog is enough. Convert the file when someone else will print it or asks for a gray PDF." },
		{ question: "Why does my printer still use color ink?", answer: "It mixes gray from color inks. Choose black and white in the print dialog, or convert with Pages as pictures." },
		{ question: "Can I convert only some pages?", answer: "Not with this tool. The Invert PDF Colors tool has a page box and a grayscale effect." },
		{ question: "Is grayscale the same as black and white?", answer: "People use both words for it. Strictly, grayscale has shades of gray, while black and white has only two tones." },
	],
	seoDescription: "Convert a color PDF to grayscale. Keep the text selectable, or save pages as gray pictures so no color is left. Shows both file sizes.",
};
