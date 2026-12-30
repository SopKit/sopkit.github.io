import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type or paste text, or choose a .txt file, and get a PDF with proper pages. Line breaks, empty lines, tabs and the spaces at the start of a line are kept, so lists and program code stay in shape.

## Which letters stay text

A PDF needs a font that knows each letter. The fonts used here cover English and all other languages with Latin letters, Greek, Russian and other Cyrillic, the euro and the rupee sign. Hindi, Marathi, Bengali, Gujarati, Kannada, Malayalam, Odia, Punjabi, Tamil and Telugu have fonts too, which are loaded when your text needs them. All that text can be selected, copied and searched.

Arabic, Chinese, Japanese, emoji and other scripts are not in those fonts. They are drawn with the fonts of your device and put in as small pictures. On paper and on screen they look right, and right-to-left lines start at the right side. Searching or copying them does not work. The rest of the page is not affected: in a line with Arabic and English, the English words remain text. If an Arabic document must be searchable, write it in Word or LibreOffice and save it as PDF there.

## Pick the font for the job

- Sans: like Arial. For letters, notes and lists.
- Serif: like Times. For longer reading.
- Monospace: every character has the same width. For code, logs and tables that are lined up with spaces.

## How much fits on a page

At 11 points a line takes 15.4 points of height, which is 11 times 1.4. An A4 page is 842 points high. With margins of 20 mm, or 56.7 points, at the top and at the bottom there are 728.5 points left, enough for 47 lines. Our test file with 100 numbered lines gave three pages: 47, 47 and 6 lines.

Long lines wrap at a space and keep the indentation of their first part. A web address that is wider than the page is cut where the page ends and goes on below.

## Files from other programs

UTF-8, UTF-16 and the older Windows encoding are recognised, so é and € in a file from an old computer come out right. A form feed character in the file starts a new page. A .docx or .rtf file is not plain text; use the Word converter for those.`,
	features: [
		"Keeps line breaks, tabs and indentation",
		"Sans, Serif or Monospace font",
		"A4, Letter, Legal, A3 or A5, upright or sideways",
		"Real text for Latin, Greek, Cyrillic, Hindi and eight more Indian scripts, € and ₹",
		"Other scripts drawn as pictures, with a note that names them",
		"Reads .txt files in UTF-8, UTF-16 and Windows encoding",
	],
	howToUse: {
		name: "How to make a PDF from text",
		steps: [
			{ name: "Enter the text", text: "Paste it into the box named 'Or type or paste text', or choose a .txt file under 'Text file (optional)'." },
			{ name: "Set the page", text: "Choose Font, Paper size and Orientation, and change Font size (pt) and Margin (mm) if you like." },
			{ name: "Make the PDF", text: "Press Make PDF. The line above the file says how many pages it has." },
			{ name: "Download", text: "Save the PDF. It takes the name of your text file, or text.pdf." },
		],
	},
	faqs: [
		{ question: "Can I use bold text or headings?", answer: "No, plain text has none. For headings and bold words write Markdown or use a word processor." },
		{ question: "Why do my columns not line up?", answer: "Choose Monospace. In the other fonts an i is much narrower than an m, so spaces cannot line up columns." },
		{ question: "My lines are too long for the page. What helps?", answer: "Set Orientation to Landscape, or lower the font size or the margin. In Monospace at 9 points an A4 page sideways holds about 135 characters in a line." },
		{ question: "What happens when both boxes are filled?", answer: "The file wins. Remove it to use the typed text." },
		{ question: "Can I add page numbers?", answer: "Not in this tool. Add them afterwards with a tool for page numbers in PDF files." },
	],
	seoDescription: "Turn plain text or a .txt file into a PDF with real pages. Keeps tabs and indentation, sets font, paper and margins, and says how other scripts are handled.",
};
