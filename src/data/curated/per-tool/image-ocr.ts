import type { ManualToolContent } from "../../tool-manual-content";

// Written from the image-ocr engine in visual.js and ocr-reading.ts. Error rates were measured in the browser on eight made-up pages.
export const content: ManualToolContent = {
	whatItIs: `Copy the text out of a photo, scan or screenshot instead of typing it again. Add one or more pictures, press Read text, and each picture gets its own text with a Copy button and a .txt download. It reads printed English.

## How accurate it is

We made an eight-line invoice with prices, a phone number and an email address, saved it in several states, and counted wrong characters against the original:

- Sharp print, black on white: no errors.
- Small screenshot text of 13 pixels: no errors.
- Tiny text of 11 pixels: 1.4% wrong, such as a lost full stop and "mi" for "ml".
- White text on a dark screen: no errors.
- A page tilted by 8 degrees: no errors, because lines are straightened first.
- A blurred, grainy photo with a shadow across it: no errors, after the light was evened out.

These were computer-made pages in common fonts. A real photo with folds, glare or decorative type will do worse, so read the result against the picture before you use it. Digits deserve the most care: a wrong 0 in an account number looks perfectly normal.

## What happens when you press Read text

The engine is Tesseract, a well-known open-source reader, running inside your browser. The first run downloads it with its English data, about 4.5 MB, from sopkit.space. Later runs reuse the copy your browser keeps. Your pictures are not sent anywhere.

Each picture is read once. If the engine reports that it is less than 90% sure, the page evens out shadows, reads the picture a second time and keeps the reading it trusts more. A clear page took two to six seconds on our test computer; phones are slower.

## What it cannot read

Hindi, Tamil, Arabic, Chinese and other scripts are not supported. The English engine does not refuse them. It forces the shapes into Latin letters, and a line of Devanagari comes back as something like "TE Uh UIST". When the engine is under 70% sure, a box called Check this first appears above the text to warn you.

Handwriting gives poor results. Tables lose their columns, since text is returned line by line. Accented letters are unreliable: in our test "Muñoz" came back as "Munoz" and "Größe" as "GréRe", while "café" was right.

## Getting a better reading

Hold the camera parallel to the page and fill the frame with text. Crop out photos, logos and page edges, which the engine tries to read as letters. For a screenshot, zoom the page in before you take it. Capital letters should be at least 10 pixels tall, since our 8-pixel sample already had mistakes.`,
	features: [
		"Reads printed English from photos, scans and screenshots",
		"Straightens tilted pages before reading",
		"Evens out shadows and reads again when the first try is doubtful",
		"Warns you when the engine is less than 70% sure",
		"Several pictures in one go, each with its own text file",
		"Engine and language data load once, about 4.5 MB, from this site",
	],
	howToUse: {
		name: "Turn a picture into text",
		steps: [
			{ name: "Add pictures", text: "JPG, PNG, WebP, HEIC and TIFF files open here." },
			{ name: "Press Read text", text: "The first run downloads the reading engine, about 4.5 MB." },
			{ name: "Check doubtful pages", text: "If Check this first appears, compare that picture with its text closely." },
			{ name: "Take the text", text: "Press Copy, or Download for a .txt file." },
		],
	},
	faqs: [
		{ question: "Can it convert a Hindi image to text?", answer: "No. Only the English data is included, and Hindi comes out as random Latin letters. Google Lens and Google Drive can read Hindi pictures." },
		{ question: "Can it read handwriting?", answer: "Not usefully. The engine was trained on printed type. Neat separate capitals may come through, joined writing will not." },
		{ question: "Is my picture uploaded for the OCR?", answer: "No. The reading engine is downloaded to your browser and works there, so the picture stays on your device." },
		{ question: "Why is the first picture so slow?", answer: "The engine and its English data, about 4.5 MB together, have to arrive first. Your browser keeps them, so the next visit starts faster." },
		{ question: "How do I get text out of a PDF?", answer: "Use a PDF OCR tool, or save the page as a picture and add it here." },
		{ question: "Does it keep the layout?", answer: "It keeps lines and paragraphs. Columns, tables, fonts and colours are lost." },
	],
	seoDescription: "Copy printed English text out of photos, scans and screenshots. The OCR runs in your browser after a 4.5 MB download. No Hindi or handwriting.",
};
