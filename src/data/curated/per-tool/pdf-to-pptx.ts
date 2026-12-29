import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `The converter puts a picture of each PDF page on a slide of its own. The slides look exactly like the pages, in every program and on every computer. The words on them cannot be edited, because they are part of the picture.

## Is that what you need?

It is the right tool when a PDF has to be shown from PowerPoint, Keynote or Google Slides: a report between your own slides, an exam paper on the projector, a poster with a drawing on top. You can add text boxes, arrows, ink and animations over the picture.

It is the wrong tool if you want to change the wording. For that, convert the PDF to Word, or copy the text from the notes, as described below.

## Your text is still at hand

With "Put the text of the page into the speaker notes" switched on, the words of each page go below the slide. There they can be searched, copied and read by a screen reader, and you see them in presenter view. Scans have no text, so their notes stay empty and the result tells you.

## Slide size

- Same as the page: no borders. The size of the first page is taken for the whole file, since a presentation has only one slide size. Other pages are fitted into it and centred.
- Widescreen 16:9 and Standard 4:3: for joining the slides with an existing deck. An upright A4 page then fills only the middle, with white at both sides.

A try with a two-page A4 letter made two slides of 21 by 29.7 cm. The text of both pages was in the notes. In the 16:9 version the slides measured 33.87 by 19.05 cm, the usual size in PowerPoint.

## Sharpness and file size

Every picture has about 2,400 pixels on its long side, enough for a 4K projector at normal use. Zooming far into small print shows its limits. Text pages take around 50 to 100 KB each; pages full of photos take more.`,
	features: [
		"One slide for each page, with an exact picture of it",
		"Page text in the speaker notes",
		"Slides in the shape of the page, 16:9 or 4:3",
		"Works for scans, posters and mixed page sizes",
		"Chosen pages only, for example 3-8",
		"Opens locked PDFs with the password",
	],
	howToUse: {
		name: "How to show a PDF in PowerPoint",
		steps: [
			{ name: "Choose the PDF", text: "Add the file and type the pages you want to show in Pages." },
			{ name: "Pick the slide size", text: "Take Same as the page for a separate file, or Widescreen 16:9 if the slides go into an existing deck." },
			{ name: "Decide about the notes", text: "Leave the speaker notes switched on if you want to search or copy the text later." },
			{ name: "Convert", text: "Press Convert to PowerPoint and download the .pptx file." },
		],
	},
	faqs: [
		{ question: "Why can I not click into the text?", answer: "Each slide holds one picture. A PDF does not store slides, titles or bullet lists, and rebuilding them by guesswork leaves a mess of small text boxes." },
		{ question: "How do I get the slides into my own presentation?", answer: "Open both files and drag the slides over, or use Reuse Slides in PowerPoint. Choose the same slide size first to avoid borders." },
		{ question: "Does it bring back animations?", answer: "No. They are gone as soon as a presentation is saved as PDF." },
		{ question: "Can I open the file in Google Slides?", answer: "Yes. Upload it to Google Drive and open it there; the pictures and notes are kept." },
		{ question: "Is there a way to get only the text?", answer: "Yes. Use the PDF to text or PDF to Word tool. That is faster than copying it from the notes." },
	],
	seoDescription: "Put each PDF page on its own PowerPoint slide as a sharp picture. Text goes into the speaker notes; the words on the slide itself cannot be edited.",
};
