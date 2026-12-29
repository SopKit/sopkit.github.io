import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Add a photo or a drawing and this page turns it into ASCII art: a picture made of characters such as @, # and a full stop. You set the number of characters in a line, the contrast and the signs, then copy the text or save it as a file. Until you add a picture, a shaded ball shows what the settings do.

## How brightness becomes a sign

The picture is reduced until one pixel is left for each character. Every pixel has a brightness, and the brightness picks a sign from a row that runs from heavy to empty:

- @ % # * + = - : . and a space

For letters on white, black becomes @, a middle grey becomes = and white becomes a space. Green counts most and blue least, the way the eye sees them.

## Light page or dark page

This is the setting that people miss. On a white page the signs are the dark parts. In a terminal or a dark chat window the signs shine, so the same text shows a negative, with black hair turned white. Choose Where you will show it before you copy, and the order is turned round for you. Swap light and dark makes a negative on purpose.

## Width decides what you can recognise

A character is about twice as high as it is wide, so the page uses fewer lines than you might expect. A square picture at 80 characters gets 44 lines, and a photo of 1,200 by 800 pixels gets 29.

- 40 characters: a logo, a simple face, a chat message
- 80: a portrait. It fits an ordinary terminal window
- 150 to 200: groups and scenes, but only in a small font on a wide screen

If the result looks like fog, raise the contrast to about 1.5 before you add width. One subject in front of a plain wall beats any setting.

## The four sets of signs

Ten signs is the classic look. Fine has 21 and gives smoother skies and cheeks. Blocks uses █ ▓ ▒ ░, which cover more of each cell and look bold at small widths. They are not in the old ASCII table, so a very old system may not show them. Digits is for fun.

## Where it falls apart

Every sign must be equally wide. In a code block, a terminal, a text editor or a README in a code fence the lines meet. In a normal WhatsApp message, an email or a Word page with a common font they do not. WhatsApp has a remedy: put three backticks before and after the text. Anywhere else, use Save PNG and post the picture of the text.

A line that is wider than the window breaks and ruins everything below it, and phones show only around 40 characters across.`,
	features: [
		"20 to 200 characters in a line, with the height worked out for you",
		"Separate output for light and dark backgrounds",
		"Four sets of signs, including blocks",
		"Contrast from 0.5 to 3 and a negative",
		"Transparent parts of a PNG stay empty",
		"Copy, text file or PNG",
	],
	howToUse: {
		name: "How to turn a picture into ASCII art",
		steps: [
			{ name: "Choose a picture", text: "Drop it, click the box or paste it from the clipboard." },
			{ name: "Set where you will show it", text: "Light page, dark letters for documents. Dark page, light letters for a terminal." },
			{ name: "Move Characters in a line and Contrast", text: "The text below follows at once and always fits the box." },
			{ name: "Copy or save", text: "Paste into a code block, or press Save PNG for places with normal letters." },
		],
	},
	faqs: [
		{ question: "Why does my ASCII art look broken after pasting?", answer: "The place you pasted it uses a font with letters of different widths. Put it in a code block or use the PNG." },
		{ question: "How do I send ASCII art on WhatsApp?", answer: "Type three backticks, paste the text and type three backticks again. Keep it to about 30 characters wide, or the lines wrap." },
		{ question: "Can it make big letters from a word?", answer: "No, this page works from pictures. You can write the word in an image editor and add that image." },
		{ question: "Does it keep the colours?", answer: "No. Only brightness is used, and the text has one colour." },
		{ question: "Which pictures work best?", answer: "A single subject with clear light and shadow. Busy backgrounds and flat grey light turn into noise." },
		{ question: "Is my photo uploaded?", answer: "No. The browser reads the file and does the counting on your device." },
	],
	seoDescription: "Turn a photo into ASCII art 20 to 200 characters wide. Separate output for light and dark backgrounds, four sign sets, and copy, text file or PNG.",
};
