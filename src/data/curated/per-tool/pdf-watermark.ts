import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A watermark tells every reader something about the page they are holding: that it is a draft, that it is confidential, or whose work it is. You can put words or a picture on the pages here, once in the middle or repeated over the whole sheet.

## Settings that work

The page opens with the word CONFIDENTIAL in gray, 60 points, climbing at 45 degrees, at an opacity of 25%. For an ordinary letter you can use that as it is. Some advice for changing it:

- Opacity: 15 to 30% keeps the text below easy to read. Above 50% it gets in the way, above all on a black-and-white printer.
- Size: long lines are made smaller by themselves when they do not fit the page. The result tells you on how many pages that happened.
- Repeated over the whole page: harder to crop away than a single mark. Good for samples and proofs.
- Pages: leave a cover clean by typing 2- in the Pages box.

For a logo, use a PNG with a transparent background. A JPG brings its white box along, though at low opacity you may hardly see it. The width is given in percent of the page, so the logo keeps its proportion on A4 and A5 alike.

## Pages that are turned or cropped

Scanners often save a page sideways and add a note that says "turn me". Simple watermark tools miss the note and print the text along the wrong edge. We tested with six pages: turned by 90, 180 and 270 degrees, cropped, and in three paper sizes. The mark was centred and climbed to the right on all six.

Hindi and other scripts work as well. The built-in PDF fonts have no such letters, so in that case the watermark is drawn as a sharp picture.

## What a watermark cannot do

It is a sign, not a lock. Someone with a PDF editor can take it off, because it lies on the page as a separate piece. For a proof that should be hard to clean, use the repeated layout and then save the pages as pictures. To keep people from opening the file at all, set a password.`,
	features: [
		"Text in any language, or a PNG, JPG or WebP logo",
		"Single mark in the middle or a pattern over the page",
		"Size, color, angle and opacity can be set",
		"Chosen pages only, for example without the cover",
		"Sits straight on rotated, cropped and mixed-size pages",
		"Shrinks a line that is too long for the page",
	],
	howToUse: {
		name: "How to add a watermark to a PDF",
		steps: [
			{ name: "Add the PDF", text: "Drop the file and wait for the page count." },
			{ name: "Choose text or picture", text: "On the Text tab write your words. On the Picture or logo tab choose an image and its width." },
			{ name: "Adjust", text: "Set Layout, Pages, Angle and Opacity. The defaults suit most letters." },
			{ name: "Apply and check", text: "Press Add watermark, look through the preview, and download the file." },
		],
	},
	faqs: [
		{ question: "Can the watermark be removed again?", answer: "Not with this tool, so keep the original. Someone with a PDF editor may be able to remove it." },
		{ question: "Is the watermark in front of the text or behind it?", answer: "In front, but see-through. That way it also shows on scanned pages, where a mark behind the picture would be invisible." },
		{ question: "How do I leave out the first page?", answer: "Type 2- in the Pages box. That means page 2 to the end." },
		{ question: "Which opacity should I use?", answer: "Start with 25%. Print one page before you send a hundred, as printers often make gray darker than the screen does." },
		{ question: "Can I put my logo in a corner?", answer: "No, a single mark goes in the middle. To place a picture at another spot, use the sign tool, which lets you drag it." },
		{ question: "Does the text below stay searchable?", answer: "Yes. Only the mark is added; the page itself is not changed." },
	],
	seoDescription: "Add a text or logo watermark to a PDF. Set size, angle, opacity and pages, or repeat it over the sheet. Sits straight on rotated and cropped pages too.",
};
