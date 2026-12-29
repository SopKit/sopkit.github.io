import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This tool prints one line of text at the top of your PDF pages, one at the bottom, or both. Type the lines, press Add header and footer, and download the new PDF. Four codes are filled in for you: {file} becomes the file name, {date} the date in its own box, {n} the page and {total} the number of pages.

## An example

A 9-page file called Lease agreement.pdf was run with these settings:

- Header text: {file}, position left
- Footer text: Page {n} of {total}, position center
- Font size 10 pt, 24 pt from the page edge

Every page now shows "Lease agreement" at the top left. The footer runs from "Page 1 of 9" to "Page 9 of 9". Codes can be mixed with words, so "Draft, {date}, not for signature" works as well.

## The date is plain text

The box Text for {date} starts with today's date written out, but it accepts anything: 2026-03-01, "March 2026" or "Revision 4". It is printed exactly as typed and does not change when the PDF is opened later.

## Leaving out the cover

Type 2- in the Pages box to start on the second page. {n} still counts from the front of the document, so that page says "Page 2 of 9". If the second page should be called page 1, use the Add Page Numbers to PDF tool for the numbers and this one for the other text.

## Fit and position

Header and footer have separate left, center and right settings, and share one font size, color and distance from the edge. A line that is wider than the page is made smaller until it fits. In our test a 114-character header at 10 pt fitted on A4, Letter and Legal pages and was reduced only on an A5 page in the same file.

The text goes over the existing page. No space is made for it, so a document printed close to the edges can end up with two lines on top of each other. In that case add white space first with the Add Margins to PDF tool. For a page that was scanned sideways and turned, top and bottom mean what you see on the screen.

## Good to know

- Both lines are real text: they can be searched, copied and read aloud by a screen reader.
- Running the tool twice adds a second line and does not replace the first. Start again from the original file to correct a mistake.
- The built-in Helvetica font has no Hindi, Arabic, Chinese or Cyrillic letters. You get an error that names the characters, not a page full of question marks.
- Headers that differ between odd and even pages need two runs, one for each page list.`,
	features: [
		"Header and footer in one run, each with its own left, center or right position",
		"Codes for file name, date, page and page count",
		"A free date text, so any date style or a version number can be used",
		"Page ranges, for example to skip a cover page",
		"Shrinks a line that is too wide and tells you when it did",
		"Reads the turn and the visible area of each page before placing the text",
	],
	howToUse: {
		name: "How to add a header and footer to a PDF",
		steps: [
			{ name: "Choose the PDF", text: "Drop the file on the PDF file area. Its name, without .pdf, is what {file} will print." },
			{ name: "Write the lines", text: "Edit Header text and Footer text. Empty one of them if you need only the other." },
			{ name: "Set position and look", text: "Pick Header position and Footer position, then the font size, color and distance from the page edge." },
			{ name: "Apply and check", text: "Press Add header and footer, download the PDF and look at the first, a middle and the last page." },
		],
	},
	faqs: [
		{ question: "How do I add a footer to a PDF without Acrobat?", answer: "Choose the PDF here, empty the Header text box, write your footer and press Add header and footer. You get a new PDF with the line on every page." },
		{ question: "Can I put text on the left and the page number on the right?", answer: "Yes, in two runs. Add the left footer first, then open the new file and add a footer with only {n} at the right." },
		{ question: "Can I add a logo to the header?", answer: "No, only text. The PDF Watermark tool can put a picture on every page." },
		{ question: "How do I remove a header added here?", answer: "Go back to your original file, which is never changed. The added line becomes part of the page and there is no undo in the new PDF." },
		{ question: "Does it work on scanned PDFs?", answer: "Yes. The scan stays as it is and the header or footer is added over it as real text." },
		{ question: "Why are my two lines overlapping the document?", answer: "The page has no free margin there. Reduce the distance from the edge or the font size, or widen the margins of the PDF first." },
	],
	seoDescription: "Add a header and footer to every page of a PDF: file name, date, page number and your own text. Choose pages, position, size and color.",
};
