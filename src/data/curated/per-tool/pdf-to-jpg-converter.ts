import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn PDF pages into pictures, for a slide, a chat, a web page or a form that accepts only JPG. You get one picture for each page. A single page is downloaded as it is; several come in a ZIP or one by one.

## Which size do I need?

A PDF page has no pixels. You decide how many it gets, by choosing the DPI. For an A4 page this means:

- Screen, 96 DPI: about 794 by 1123 pixels. For chats and quick previews.
- Clear, 150 DPI: 1240 by 1754 pixels. Text is easy to read on any screen. This is the setting at the start.
- Print, 300 DPI: 2480 by 3508 pixels. For printing, or for cutting out a detail.

Twice the DPI means four times the pixels and a much larger file. If an upload form has a limit, start with 150.

## JPG, PNG or WebP

- JPG is accepted everywhere and is right for photos and scans.
- PNG keeps every edge sharp. Best for text, tables and line drawings, with larger files.
- WebP is smaller than both. Some older programs do not open it.

## A look at a real run

We converted a file with six pages in different sizes. It gave six JPG pictures with 202.4 KB in all. Sideways pages came out upright, as a reader shows them, and a page that had been cropped showed only the visible part. The names ran from mixed-page-1.jpg to mixed-page-6.jpg. In a file with a hundred pages, the numbers get zeros in front, so page 2 is not sorted behind page 19.

You do not have to convert everything. Type 1, 3-5 in the Pages box for a few pages.

## Good to know

In a picture, text cannot be selected, and links are gone. If you want the words, convert to text or to Word instead. If you want the photos that are inside a PDF, in their original quality, use a tool that extracts images: here you get the whole page with everything on it. Pages as large as a poster are saved with fewer DPI when the browser could not hold them otherwise, and the result says so.`,
	features: [
		"One picture for each page as JPG, PNG or WebP",
		"Three sizes, from screen to print",
		"Shows every picture with its size in pixels before you download",
		"ZIP for all pages, or single downloads",
		"Converts only the pages you type",
		"Rotated and cropped pages come out as you see them",
	],
	howToUse: {
		name: "How to convert a PDF to JPG",
		steps: [
			{ name: "Choose the PDF", text: "Drop it in the file box, or click the box to browse." },
			{ name: "Set Format and Size", text: "JPG and Clear (150 DPI) are fine for most uses." },
			{ name: "Choose pages", text: "Leave Pages empty for all, or type 1, 3-5." },
			{ name: "Convert", text: "Press Convert to pictures, then save single pictures or Download all as ZIP." },
		],
	},
	faqs: [
		{ question: "How do I turn just one page into a JPG?", answer: "Type its number in the Pages box. You then get a single .jpg file and no ZIP." },
		{ question: "Why is the text in my picture blurred?", answer: "The size is too small for the way you use it. Choose Print (300 DPI) or the PNG format." },
		{ question: "Can I make the picture smaller than 100 KB?", answer: "Take Screen (96 DPI) first. If that is not enough, use an image compressor on the JPG." },
		{ question: "Is the background white or transparent?", answer: "White, in all three formats." },
		{ question: "Can I open the ZIP on a phone?", answer: "Yes. Tap it in the Files app. Or save the pictures one by one with the button under each." },
		{ question: "Does it work with locked PDFs?", answer: "Not directly. Take the password off with the unlocker, then convert that copy." },
	],
	seoDescription: "Convert PDF pages to JPG, PNG or WebP pictures in three sizes up to 300 DPI. Save one page, a few, or all as a ZIP. Nothing is uploaded.",
};
