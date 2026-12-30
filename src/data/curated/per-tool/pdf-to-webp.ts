import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Use this page when PDF pages have to go on a website and load fast. Every page you choose is drawn and saved as a WebP picture, a format made for the web that takes far less space than PNG or JPG.

## How much smaller?

We saved the same two A4 pages, text with a short list, at 144 DPI in both formats:

- PNG: 87,188 and 79,962 bytes
- WebP at quality 92: 28,170 and 21,666 bytes

The WebP pages took 30 percent of the space: 49,836 bytes against 167,150. For pages with photos the gap to PNG is usually wider still, while the gap to a good JPG is more modest.

## Picking a quality

The Quality box takes 1 to 100. It starts at 85, where printed text looks clean at normal size. Under 60 you begin to see smudges around letters. Above 95 the files grow quickly and hardly anybody can tell the difference. This is the kind of WebP that loses a little detail; for exact pixels take PNG.

A web page rarely needs more than 150 DPI. If the picture is shown 800 pixels wide, 100 DPI gives 827 pixels for A4 and is enough. For screens with double density, choose twice the shown width.

## Where WebP causes trouble

- Safari shows WebP pictures but cannot write them. On an iPhone, iPad or Mac, use Chrome or Firefox on the Mac, or make PNG files. On the iPhone and iPad all browsers share the engine of Safari, so there the tool stops with a message.
- Many print shops, exam portals and older office programs reject the format. Send them JPG.
- WebP has no place for a DPI value, so a layout program cannot know the printed size.

## For search and for people who listen

A picture of a page hides its words from search engines and screen readers. When you put a document online this way, write a short alt text, and offer the PDF or the text next to the picture.`,
	features: [
		"One WebP picture for each page",
		"Quality from 1 to 100",
		"Resolution in DPI, with 150 at the start",
		"Transparent background if you want one",
		"Tells you the pixel size and the total file size",
		"Works on chosen pages and on locked files",
	],
	howToUse: {
		name: "How to turn PDF pages into WebP",
		steps: [
			{ name: "Add the PDF", text: "Choose the file and, if you like, type page numbers such as 1-3 in Pages." },
			{ name: "Balance size and look", text: "Set Resolution (DPI) and Quality (%). The values 150 and 85 are a good first try." },
			{ name: "Run it", text: "Press Convert to WebP and look at the pictures. The line at the top shows how large they are together." },
			{ name: "Download", text: "Save single pictures, or use Download all for a ZIP." },
		],
	},
	faqs: [
		{ question: "Does every browser show WebP?", answer: "All current ones do, Safari since version 14 from 2020. Very old phones may not." },
		{ question: "Can I put a WebP picture into Word?", answer: "Current Microsoft 365 versions accept it. Older ones do not; use PNG or JPG for them." },
		{ question: "Why is my WebP larger than the PDF?", answer: "A PDF stores text as letters, which takes almost no space. A picture stores every spot of the page. That is normal for text documents." },
		{ question: "What does the transparent option do?", answer: "It leaves out the white sheet, so the web page shows through between the letters. Scans keep their paper colour." },
		{ question: "Is a scan worth converting?", answer: "Yes. Two scanned pages came out at 33 KB in our test, at 150 DPI and quality 85." },
	],
	seoDescription: "Convert PDF pages to small WebP pictures for websites. Set quality and DPI, keep a transparent background and see the pixel size and file size at once.",
};
