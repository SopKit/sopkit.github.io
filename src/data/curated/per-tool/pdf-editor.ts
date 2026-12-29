import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This editor writes on top of a PDF. You can type words, set ticks and crosses, place a logo or photo, and cover something with a plain box. It cannot change a sentence that is already printed on the page, because a PDF stores finished letters at fixed places and not paragraphs. The usual way around that is to cover the old words and type the new ones over them.

## Good for forms that cannot be filled in

Many application forms are PDFs without any field to click. Open the form here, click a line, type your answer, then switch to Tick and click the boxes. If the PDF does have real fields, the page tells you so. In that case a form filler is the better choice, since your answers then stay changeable.

## What we tried

We took a file with four pages stored at 0, 90, 180 and 270 degrees, and a second one with cropped pages. On every page we clicked at 40 percent from the left and 20 percent from the top and typed a word. In the saved files, the word stood within half a percent of that spot and read upright each time, on a wide screen and on a phone-size one. The older version of this page put it up to 47 percent of the page width away, so please delete any old copy that looked wrong and do it again.

We also put 14 things on the four turned pages: ticks, covers, a round red logo and the word नमस्ते. All of them were where they had been on the screen.

## Fonts and languages

Text in English and other Western European languages is saved as real text in Helvetica, Times or Courier style. You can search and copy it later. Hindi, Tamil, Arabic, Chinese and similar scripts are not part of the fonts built into PDF, so those lines are saved as a sharp picture made with the fonts of your device. They look right and print well, but they cannot be selected.

## A cover is not a black marker

A cover hides words from the eye only. They remain in the file, and anyone can copy them out from under the box. We checked this: the covered word was still found in the saved PDF. Use a redaction tool for account numbers, names or anything else that must be gone.

## Working without a mouse

Press Add text, type, then move the text with the arrow keys. Pictures, ticks and covers change size with Shift and an arrow key, and Delete removes what is selected.`,
	features: [
		"Text in three type styles, any color, from 4 to 200 points",
		"Ticks, crosses and dots for paper-style forms",
		"JPG, PNG and WebP pictures that can be moved and resized",
		"Covers in any color, drawn under your new text",
		"Lands where you clicked on rotated and cropped pages too",
		"Scripts such as Devanagari are added as a sharp picture",
	],
	howToUse: {
		name: "How to write on a PDF",
		steps: [
			{ name: "Open the file", text: "Drop the PDF on the page and go to the page you want with the arrows below the picture." },
			{ name: "Pick what to add", text: "Choose Text, Tick, Picture or Cover." },
			{ name: "Place it", text: "Click the spot for text and ticks, choose an image file for a picture, or drag a box for a cover." },
			{ name: "Adjust", text: "Drag things to move them. Size, font and color apply to whatever is selected." },
			{ name: "Save", text: "Press Save PDF, look through the preview, then download the copy ending in -edited." },
		],
	},
	faqs: [
		{ question: "Can I change the existing text of a PDF here?", answer: "No. You can cover it and type over it. To rewrite whole paragraphs, convert the PDF to Word, or change the document it was made from." },
		{ question: "How do I match the font of the page?", answer: "Choose the nearest of the three styles and compare the size with a line next to it. Most office documents use 10 to 12 points." },
		{ question: "Can someone else change what I typed?", answer: "It becomes part of the page, like the printed text, so a normal viewer cannot edit it. A PDF editing program still can." },
		{ question: "Why does the page say my PDF is locked?", answer: "It has a password or editing restrictions. Remove them first with an unlocker, if you are allowed to, and open that copy." },
		{ question: "Can I add my signature?", answer: "Yes, as a picture. The Sign PDF tool is easier, because it lets you draw one and removes the paper background from a photo." },
		{ question: "Does editing break a digital signature in the file?", answer: "Yes. Any saved change makes an existing digital signature invalid, whatever editor you use." },
	],
	seoDescription: "Type on a PDF, tick boxes, add a picture or cover a part, right where you click. Existing text cannot be retyped, and covered words stay in the file.",
};
