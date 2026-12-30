import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `To convert an EPUB to PDF, open the book here, choose a page size and text size, and press Create PDF. You get real text that can be selected and searched, bookmarks for the chapters and working links, and the book is read on your own device.

An EPUB has no pages. It is a package of web pages that a reading app lays out again for every screen. A PDF is the opposite: each line has a fixed place. The converter therefore has to typeset the book, and your settings decide how it looks and how long it gets.

## Worked example

We converted a free EPUB of Moby-Dick with 212,885 words. On A4 with 12 pt text and normal margins it became 419 pages, 1.7 MB, with 141 bookmarks. Only the page and text size were changed for these:

- A4 at 16 pt, for tired eyes: 662 pages.
- 6 × 9 in at 11 pt, a common paperback size: 638 pages.
- A5 at 12 pt: 832 pages. At 10 pt it drops to 614.

The same 18 mm margin takes a bigger share of a small sheet, so choose Narrow margins to save pages on A5. If you plan to print two pages on each A4 sheet, start with A5: two of them fill the sheet exactly and the text is not shrunk.

## What is kept

- Chapters start on a new page, in the reading order the book defines.
- Headings, paragraphs, bold and italic text, lists, block quotes, code, footnote links and simple tables.
- Pictures in JPG, PNG, GIF, WebP and SVG, scaled to fit the page. The cover comes first.
- The table of contents, turned into PDF bookmarks with the same levels. If the book has none, its headings are used.
- Title and author, which PDF readers show and search by.

## What changes

The publisher's design is not copied. Text is set in Times or Liberation Sans in black, without the book's own fonts, colours or decorative first letters. Formulas are flattened to a line of plain characters, so a maths textbook will not convert well. Audio, video and quizzes are left out. Fixed-layout books such as comics and picture books lose their page design, because their words and pictures are placed one after another.

Page numbers count the PDF's pages. They will not match a printed edition, so do not cite them as such.

## Alphabets

The fonts cover Latin letters, including Polish, Czech and Turkish, along with Greek and Cyrillic. Nine Indian scripts work too: Devanagari for Hindi, Marathi and Sanskrit, Bengali, Gurmukhi, Gujarati, Odia, Tamil, Telugu, Kannada and Malayalam. Joined letters and vowel signs are shaped as they should be, and the words stay text that you can search and copy. We compared a test page with the same page in Chrome, and the letters matched.

Arabic, Urdu, Hebrew, Chinese, Japanese, Korean, Thai and other scripts are not supported. The book is checked when you open it. A few foreign words print as empty boxes, and you are told which characters are affected and how many there are. If more than a quarter of the text could not be drawn, no PDF is made. Vietnamese and ancient Greek letters lose accents the font does not have, and that is counted too.

## Copy-protected books

Books from most big shops and library loans are locked with DRM. Their pages are encrypted for one account, so the converter says so and stops. It cannot remove the lock. Use the shop's or library's own app, or ask the seller for a DRM-free copy. Some EPUBs only have scrambled fonts, which is normal, and those convert fine.

## Limits and common mistakes

- Kindle files (AZW, KFX, MOBI) are a different format, even when they are renamed to .epub.
- The file may be up to 300 MB, and the whole book has to fit in the browser's memory. Large picture books are safer on a computer than on a phone.
- Words are not split at the end of a line. With large text on a small page, justified lines can show wide gaps, and Left aligned looks better.
- Wide tables are squeezed into the page width. Try A4 if columns become too narrow.
- Changing a setting removes the finished PDF. Press Create PDF again; the book does not have to be opened a second time.`,
	features: [
		"Reads EPUB 2 and EPUB 3 books and follows their own reading order",
		"Writes selectable, searchable text instead of pictures of pages",
		"Turns the table of contents into PDF bookmarks and keeps links and footnotes clickable",
		"A4, A5, US Letter or 6 × 9 in pages, text from 9 to 20 pt and three margin widths",
		"Times or Liberation Sans type, justified or left aligned, with optional page numbers",
		"Real text for Hindi, Bengali, Tamil and six more Indian scripts",
		"Tells you before converting which characters, formulas or damaged parts will not come through",
		"Recognises DRM and says so plainly instead of producing garbage",
	],
	howToUse: {
		name: "How to convert an EPUB book to PDF",
		steps: [
			{ name: "Open the book", text: "Press Choose an EPUB book or drop it here. The title, author, number of words and pictures appear when it has been read." },
			{ name: "Read the notes", text: "If there is a Before you convert list, it names what cannot be carried over, such as an unsupported script or a damaged chapter." },
			{ name: "Choose the layout", text: "Under PDF settings, set Page size, Text size, Margins, Typeface and Text alignment, and switch Page numbers on or off." },
			{ name: "Create the PDF", text: "Press Create PDF. A long novel takes a few seconds on a computer, and Cancel stops it at any time." },
			{ name: "Check and save", text: "Look through the Preview or press Open in a new tab, then press Download PDF. Change a setting and create it again if the text is too small." },
		],
	},
	faqs: [
		{ question: "How do I convert an EPUB to PDF for printing?", answer: "Choose the paper size your printer uses, 11 or 12 pt text and Normal margins, and leave Page numbers on. For a booklet, use A5 and let the printer put two pages on each A4 sheet." },
		{ question: "Can I convert an EPUB I bought or borrowed from a library?", answer: "Only if it has no DRM. Many shop and library books are encrypted for one app or account; the converter detects this and stops, and it cannot remove the protection." },
		{ question: "Will the PDF have a clickable table of contents?", answer: "Yes, as bookmarks in the side panel of your PDF reader. If the book includes a contents page of its own, the links on it work too." },
		{ question: "Why does the PDF look different from my e-reader?", answer: "An EPUB is laid out fresh by every app. This converter uses its own plain typesetting and does not copy the book's fonts, colours or decorations." },
		{ question: "Why does my book show empty boxes or get refused?", answer: "It contains characters the fonts do not have. Latin, Greek, Cyrillic and nine Indian scripts work, but Arabic, Hebrew, Chinese, Japanese, Korean and most other scripts do not." },
		{ question: "Can I convert a Hindi EPUB to PDF?", answer: "Yes. Hindi, Marathi, Bengali, Tamil, Telugu, Gujarati, Kannada, Malayalam, Punjabi and Odia books become PDFs with real text. The fonts for the script are loaded when you open such a book, 0.1 to 0.5 MB." },
		{ question: "How many pages will my book have?", answer: "Moby-Dick, with 212,885 words, gives about 500 words per page on A4 at 12 pt and about 330 on a 6 × 9 in page at 11 pt. Divide your book's word count, shown after opening, by that number for a first guess." },
		{ question: "Does it work with a Kindle book?", answer: "No. Kindle files use other formats such as AZW and KFX, and are usually copy-protected. Only EPUB files can be opened here." },
	],
	seoDescription: "Convert EPUB to PDF with selectable text, chapter bookmarks and links. Pick A4, A5, Letter or 6 × 9 in, text size and margins, all in your browser.",
};
