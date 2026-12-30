import type { ManualToolContent } from "../../tool-manual-content";

// Written from the image-ocr engine in visual.js and ocr-reading.ts. Error rates were measured in the browser on eight made-up pages.
export const content: ManualToolContent = {
	whatItIs: `Copy the text out of a photo, scan or screenshot instead of typing it again. Add one or more pictures, press Read text, and each picture gets its own text with a Copy button and a .txt download. It reads print in 16 languages: English, ten Indian languages, French, German, Italian, Portuguese and Spanish.

## How accurate it is

We made an eight-line invoice with prices, a phone number and an email address, saved it in several states, and counted wrong characters against the original:

- Sharp print, black on white: no errors.
- Small screenshot text of 13 pixels: no errors.
- Tiny text of 11 pixels: 1.4% wrong, such as a lost full stop and "mi" for "ml".
- White text on a dark screen: no errors.
- A page tilted by 8 degrees: no errors, because lines are straightened first.
- A blurred, grainy photo with a shadow across it: no errors, after the light was evened out.

These were computer-made pages in common fonts. A real photo with folds, glare or decorative type will do worse, so read the result against the picture before you use it. Digits deserve the most care: a wrong 0 in an account number looks perfectly normal.

## Hindi, Tamil, Bengali and other languages

Choose the language under Language of the text. This matters more than anything else on this page, because the engine forces every shape into the letters it knows. A line of Hindi read as English comes back as something like "TE Uh UIST".

Hindi, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil and Telugu are read together with English, since forms and notices mix both. We printed one paragraph in each language and read the pictures back. In 15 of the 16 languages every letter was right, also in a Hindi application with the words "PAN Card" and "Rs. 1,250" in the middle of the lines. Odia had 5 wrong letters out of 89, mostly the sentence mark ।, which was taken for a vowel sign.

Marathi has its own entry for a reason: read as Hindi, the word वेळेवर was lost, since Hindi does not use the letter ळ.

## What happens when you press Read text

The engine is Tesseract, a well-known open-source reader, running inside your browser. The first run downloads it with the data of your language, 3 to 8 MB together, from sopkit.space. Later runs reuse the copy your browser keeps. Your pictures are not sent anywhere.

Each picture is read once. If the engine reports that it is less than 90% sure, the page evens out shadows, reads the picture a second time and keeps the reading it trusts more. A clear page took two to six seconds on our test computer; phones are slower.

## What it cannot read

Arabic, Urdu, Chinese, Japanese, Russian and other languages that are not in the list. The engine does not refuse them; it returns nonsense. When it is under 70% sure, a box called Check this first appears above the text to warn you.

Handwriting gives poor results. Tables lose their columns, since text is returned line by line. Accented letters need the right language: read as English, "Muñoz" came back as "Munoz" and "Größe" as "GréRe".

## Getting a better reading

Hold the camera parallel to the page and fill the frame with text. Crop out photos, logos and page edges, which the engine tries to read as letters. For a screenshot, zoom the page in before you take it. Capital letters should be at least 10 pixels tall, since our 8-pixel sample already had mistakes.`,
	features: [
		"Reads print in 16 languages, among them Hindi, Tamil, Bengali and Marathi",
		"Straightens tilted pages before reading",
		"Evens out shadows and reads again when the first try is doubtful",
		"Warns you when the engine is less than 70% sure",
		"Several pictures in one go, each with its own text file",
		"Engine and language data load once, 3 to 8 MB, from this site",
	],
	howToUse: {
		name: "Turn a picture into text",
		steps: [
			{ name: "Add pictures", text: "JPG, PNG, WebP, HEIC and TIFF files open here." },
			{ name: "Choose the language", text: "Set Language of the text to the language of the picture. The Indian languages include English words." },
			{ name: "Press Read text", text: "The first run downloads the reading engine and the language, 3 to 8 MB." },
			{ name: "Check doubtful pages", text: "If Check this first appears, compare that picture with its text closely." },
			{ name: "Take the text", text: "Press Copy, or Download for a .txt file." },
		],
	},
	faqs: [
		{ question: "Can it convert a Hindi image to text?", answer: "Yes. Choose Hindi and English under Language of the text, and printed Devanagari comes out as Unicode text that you can paste anywhere. Handwritten Hindi does not work." },
		{ question: "Can it read handwriting?", answer: "Not usefully. The engine was trained on printed type. Neat separate capitals may come through, joined writing will not." },
		{ question: "Is my picture uploaded for the OCR?", answer: "No. The reading engine is downloaded to your browser and works there, so the picture stays on your device." },
		{ question: "Why is the first picture so slow?", answer: "The engine and the data of the language, 3 to 8 MB together, have to arrive first. Your browser keeps them, so the next visit starts faster." },
		{ question: "How do I get text out of a PDF?", answer: "Use PDF OCR to Text for a scan. It reads the same languages." },
		{ question: "Does it keep the layout?", answer: "It keeps lines and paragraphs. Columns, tables, fonts and colours are lost." },
	],
	seoDescription: "Copy text out of photos, scans and screenshots. Reads print in Hindi, English, Tamil, Bengali and 12 more languages in your browser. No upload.",
};
