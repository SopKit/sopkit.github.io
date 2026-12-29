import type { ManualToolContent } from "../../tool-manual-content";

// Checked with a 900 x 1200 px phone photo: two texts, both dragged, saved at 900 x 1200.
export const content: ManualToolContent = {
	whatItIs: `Write text on a photo and drag it to where you want it. You can place several texts on one picture, each with its own font, size and color, and save the photo at its full size.

When a photo opens, a sample line is already on it near the bottom. Type over it. The letters start at about one fourteenth of the photo's width, 64 pixels on a photo 900 pixels wide, and Size (px) changes that. The number refers to the real pixels of the photo, so the same 64 looks big on a small picture and tiny on a 6000 pixel camera file.

## Making text readable on a busy picture

White letters disappear in clouds, black ones in a shadow. The Edge setting solves that in three ways:

- Outline draws a line around each letter. It works on every background and is the starting choice.
- Shadow is softer and suits calm areas such as a wall or the sky.
- Box behind the text puts a solid panel under the words. Use it over a crowd, leaves or a pattern.

It also helps to look for the quiet part of the photo first. Most pictures have one, and text placed there needs less help. Two fonts and two colors are enough for one image.

## Moving with the keyboard

Press Tab until the text has a frame around it, then use the arrow keys. Each press moves it by about a hundredth of the picture, or by one pixel if you hold Ctrl. Delete removes the text.

## Fonts

The five choices use fonts that are already on your device: a plain sans, a serif, a typewriter style, a heavy one in the manner of Impact, and a handwriting style. A phone without Impact or a handwriting font shows its nearest match, and that is also what gets saved. What you see in the preview is what is in the file.

After saving, the words are pixels like the rest of the photo. To correct a typo you need the original picture, so do not overwrite it.`,
	features: [
		"As many separate texts as you like, each dragged to its own place",
		"Bold, italic, three alignments and five font styles",
		"Outline, shadow or solid box to keep letters readable",
		"See-through text with an opacity slider",
		"Works with mouse, finger and arrow keys",
		"Warns when a line is wider than the photo",
	],
	howToUse: {
		name: "How to put text on a photo",
		steps: [
			{ name: "Open the photo", text: "Drop it on the page or choose it from your device." },
			{ name: "Write", text: "Replace the sample in the Text box. Enter starts a new line." },
			{ name: "Style it", text: "Choose Font, Size (px), Color and an Edge." },
			{ name: "Move it", text: "Drag the words on the picture. Add another text gives you a second, independent line." },
			{ name: "Save", text: "Press Download photo." },
		],
	},
	faqs: [
		{ question: "Can I upload my own font?", answer: "No. The tool offers five styles made from the fonts your device already has." },
		{ question: "How do I put text behind a person?", answer: "You need layers for that. In the Image Layer Editor you can stack a text picture between the photo and a cut-out of the person." },
		{ question: "Can I add emoji?", answer: "Yes. Type or paste them into the Text box, and they appear in the style of your device." },
		{ question: "How do I center text exactly?", answer: "A new text starts in the horizontal middle. If you moved it, remove it and add it again, or nudge it with Ctrl and an arrow key." },
		{ question: "Will the photo be made smaller?", answer: "No. The preview may be smaller than the photo, but the text is drawn again at full size when you save." },
		{ question: "Can I write only a name and date for an exam form?", answer: "Yes, though Add Name and Date to Photo is quicker, because it sets up the white strip for you." },
	],
	seoDescription: "Write text on a photo and drag it into place. Several texts, five font styles, outline, shadow or box, saved at the full size of the photo.",
};
