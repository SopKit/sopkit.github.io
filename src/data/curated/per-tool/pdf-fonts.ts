import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This page lists the fonts in a PDF and says for each one whether it is embedded, meaning that the letter shapes travel inside the file. A font that is not embedded is swapped for another one on any device that lacks it, and line breaks, symbols and whole alphabets can change with it.

The first line of the result is the verdict. Below it stands every font with its type, how much of it is embedded, its size, and the pages that have text in it.

## Three answers you can get

These come from real files we ran through the page.

- "All 7 fonts are embedded": the bzip2 manual, 38 pages. Nothing to do; it looks the same everywhere.
- "3 fonts are not embedded, but only standard fonts": a type sample with Helvetica headings. Every PDF reader has its own stand-in for these.
- "1 font is not embedded. ArialMT will be replaced on devices without it": a one-page form. Its two visible fonts were fine; Arial was listed for text typed into the fields.

The program pdffonts gave the same names and the same yes or no for the third file.

## Why some fonts may be missing

The PDF format has 14 standard fonts that a file may use without carrying them: Helvetica, Times and Courier in four styles each, Symbol and Zapf Dingbats. Readers draw them with a similar font of their own. That is fine on screen, but PDF/A requires every font to be embedded, and many print shops refuse files with any gap.

## Subset or complete

"Embedded, only the letters used" is the normal case. A program puts in just the characters that occur, which keeps the file small. In the bzip2 manual that comes to between 5.8 and 20.1 KB for each font. The drawback shows when someone edits the PDF later: a letter that never appeared before is not there to use.

"Embedded, complete" keeps the full font. A complete font for Chinese, Japanese or Korean can take several megabytes.

## Getting a missing font embedded

The PDF alone is not enough, because the font is exactly what it lacks. Go back to the original document on a computer that has the font and export again. In Word, look for the PDF/A option in the PDF export; it forces embedding. LibreOffice embeds fonts on its own. If the original is lost, printing to PDF on a computer with the right font installed often works too.

## When copied text turns into nonsense

A note under a font warns that copying or searching may give wrong letters. Such a font has shapes but no table saying which character each shape stands for. The page looks right, yet search finds nothing. OCR is the way out.

## What is not reported

Text that was turned into outlines or scanned as a picture has no font any more, so nothing can be listed for it. The name is the one stored in the file, for example NimbusRomNo9L-Regu, and it can differ from the name you know from your font menu.`,
	features: [
		"Verdict in one sentence: everything embedded, only standard fonts missing, or fonts at risk",
		"Type, embedding, size and pages for each font",
		"Tells a subset from a complete font",
		"Warns when text in a font cannot be copied or searched properly",
		"Reads protected files, with the password if one is needed to open them",
	],
	howToUse: {
		name: "How to check the fonts of a PDF",
		steps: [
			{ name: "Add the PDF", text: "Drop the file on the PDF file box. Fill in Open password only if the file asks for one." },
			{ name: "Press List fonts", text: "All pages are read, including drawings that are reused on several pages." },
			{ name: "Read the first line", text: "Fonts that will be replaced on other devices are named there." },
			{ name: "Check the pages", text: "Each font lists where it is used, so you can look at the text in question." },
		],
	},
	faqs: [
		{ question: "How do I know if fonts are embedded in a PDF?", answer: "Run the file here and look for the word Embedded under each font. In Adobe Acrobat Reader the same information is under File, Properties, Fonts." },
		{ question: "What font does this PDF use?", answer: "The list gives the stored names. To find the font of one particular line, compare the page numbers, or look for a name with Bold or Italic in it." },
		{ question: "Is it a problem that Helvetica is not embedded?", answer: "Not on screen, because each PDF reader has a replacement. For PDF/A and for many print shops it is a reason to reject the file." },
		{ question: "Can I embed a font in a finished PDF here?", answer: "No. Export the document again from the program that made it, on a computer where the font is installed." },
		{ question: "Why does a font have six capital letters and a plus sign in other programs?", answer: "Names such as BAAAAA+Chalkduster mark a font that holds only the letters used. This page leaves the prefix out and says it in words." },
		{ question: "Why is the list empty?", answer: "The pages hold pictures or drawings only. A scan is the typical case." },
	],
	seoDescription: "List the fonts in a PDF and see which are embedded, which are subsets and which will be replaced on other devices, with the pages that use them.",
};
