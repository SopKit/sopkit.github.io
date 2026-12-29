import type { ManualToolContent } from "../../tool-manual-content";

// Written from SignatureExtractorTool.tsx and signature-ink.ts. Example figures come from a run in the browser.
export const content: ManualToolContent = {
	whatItIs: `Take a photo of your signature on paper and get the ink alone, as a transparent PNG you can place on a letter, a PDF or a form. The paper does not have to look white in the photo. Shadows, cream paper and the grey of an indoor picture are all removed.

## Why a phone photo is harder than a scan

Paper in a photo is seldom white. Under a ceiling lamp it may be light grey on one side and mid grey on the other. A tool that deletes white finds nothing to delete, or turns the whole sheet into a dark rectangle.

This one never looks for white. For every spot it estimates the brightness of the paper just around it and asks how much darker the mark is. We tested it on a page that fell from bright on the left to about half as bright on the right, with thin blue strokes and camera noise. The strokes came out whole, the sheet was gone, and the result was cropped to 961 by 335 pixels from a photo of 1200 by 800.

## Settings that matter

- Keep faint ink. Raise it when thin strokes break into dashes, as they do with a light pencil or a dry pen. Lower it when paper grain or the back of the page shows through.
- Ink colour. As written keeps the pen's own shade. Black and Blue repaint every stroke in one flat colour, which hides uneven ink.
- Remove small specks clears dust and grain. Turn it off if it takes the dot of an i.
- Crop to the signature cuts the empty paper away and leaves a small margin.

## Taking a good photo

Use a black or blue pen with a medium tip on unlined paper. Fill the frame, hold the phone flat above the sheet and avoid your own shadow falling across the ink. A hard shadow edge can survive as a faint line.

Pale blue lines on notebook paper drop out by themselves. Dark lines, a printed name or a stamp are ink too, and the page has no way of knowing they are not yours. Sign on blank paper, or cover the rest with a clean sheet before taking the photo. Pencil works only when it is clearly darker than the paper.

## PNG or JPG

Use the transparent PNG over text or a signature line, because it does not hide what lies beneath. Use the JPG on white for upload forms that refuse PNG. Many of those also set a size in kilobytes or pixels, so check the form and resize the file afterwards.

## What this picture is, and is not

An image of your name is a convenience. It carries no proof of who placed it there, and anyone who has the file can use it. Where a contract or an authority asks for a digital signature backed by a certificate, a picture does not meet that. Keep the file somewhere private; it is made on your device and is not sent to a server.`,
	features: [
		"Compares ink with the paper around it, so grey and shaded photos work",
		"Keeps the pen's colour or repaints the strokes in black or blue",
		"Removes dust specks and crops to the signature",
		"Soft stroke edges without a rim of paper colour",
		"Saves a transparent PNG or a JPG on white",
		"Opens JPG, PNG, WebP and HEIC photos and reduces them to 2,400 px at most",
	],
	howToUse: {
		name: "Lift a signature off paper",
		steps: [
			{ name: "Photograph the signature", text: "Sign on blank paper and take the photo from straight above." },
			{ name: "Add the photo", text: "Drop it in. The signature appears without the paper." },
			{ name: "Tune the strokes", text: "Move Keep faint ink until the strokes are whole and nothing else shows." },
			{ name: "Choose an ink colour", text: "Leave As written, or pick Black or Blue." },
			{ name: "Save", text: "Press Transparent PNG, or JPG on white for forms that refuse PNG." },
		],
	},
	faqs: [
		{ question: "How do I put the signature into Word or a PDF?", answer: "Insert the PNG as a picture. In Word set its text wrapping to In front of text so you can drag it onto the line. For a PDF, use a sign PDF tool and add the PNG there." },
		{ question: "Why do bits of the paper still show?", answer: "Creases and hard shadows are darker than the sheet around them. Lower Keep faint ink, or take the photo again in even light." },
		{ question: "Can it read a signature on lined paper?", answer: "Yes, if the lines are pale: in our test light blue ruling vanished at the default setting. Dark ruling is lifted together with the ink and stays." },
		{ question: "Is a signature picture legally valid?", answer: "That depends on the document and the country. A picture is accepted in many everyday cases, but it is not a certificate-based digital signature. Ask whoever receives the document." },
		{ question: "Is my signature stored anywhere?", answer: "No. The photo is processed in the page and disappears when you close it. Only the file you download remains, on your device." },
	],
	seoDescription: "Photograph your signature and get the ink alone as a transparent PNG. Works on grey, shaded phone photos, and keeps or changes the pen colour.",
};
