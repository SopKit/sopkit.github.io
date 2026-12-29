import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a name and a date, add your photo, and get back a JPG with both printed in black on a white strip. The strip sits below the photo or over its lower edge, and the file is kept inside the KB range you set.

First make sure you need it. The advice to print name and date on every exam photo is old. We read the current documents of SSC, UPSC, NEET, JEE Main, CUET, IBPS and RRB Group D, and none of them asks for that. UPSC even refuses photos that carry a signature.

## If your notice does ask for it

Other bodies set their own rules, so search your notice for the words "name and date". If the sentence is there, look for three details in it:

- Which date: the day the photo was taken, or your date of birth.
- Where: at the bottom of the picture, or on a slate held in front of you.
- Which order: this page puts the name on top and the date below.

A slate means a real board in your hands. Text added on a computer does not replace it.

## Below or over?

"Strip below the photo" makes room for the text by making the picture area a little lower. Nothing of you is covered. "Strip over the photo" keeps the picture at full height and lays the text on your chest. Choose the second only if the face would become too small.

Total width and height stay the same in both cases, so the file still matches the size the form wants.

## A long name

We typed "Asha Kumari Venkataraman Srivastava", 35 characters, with 5 January 2027 on a photo of 413 × 531 pixels. The letters were made small enough for one line, the date went below it, and the JPG was 48.2 KB. A name of 60 capital letters W still fitted on the strip, but the page marked the text as too small to read well.

## Setting the date

The date box starts empty, because a wrong date is worse than none. "Use today" is right only if the picture was taken today. Three ways of writing the date are offered: 05-01-2027, 05/01/2027 and 05 Jan 2027. The last one cannot be misread, since 05/01 means 5 January in India and May 1 in the United States.

The label before the date is up to you. DOP stands for date of photo and DOB for date of birth. If the notice shows a sample, copy it exactly, including the capitals.

## Keep the plain version

Save your photo without text as well. Other forms refuse lettering, and you cannot remove the strip from the finished JPG without losing that part of the picture.`,
	features: [
		"Name, date or both, in capitals or as typed",
		"Strip below the picture, so nothing is covered, or over it",
		"Long names shrink to fit instead of being cut off",
		"Three date styles and optional DOP or DOB label",
		"Exact pixel size and KB range for the finished file",
		"Works with names in Hindi and other scripts",
	],
	howToUse: {
		name: "How to add a name and date to a photo",
		steps: [
			{ name: "Type the name", text: "Write it as in your form. Capital letters are on; switch them off if the notice shows small ones." },
			{ name: "Pick the date", text: "Choose the day in the calendar and how it should look. Add DOP or DOB only if asked." },
			{ name: "Add and frame the photo", text: "Drag it so the face sits above the strip." },
			{ name: "Set size and KB", text: "3.5 × 4.5 cm and 20 to 50 KB are filled in. Change them to the numbers in your notice." },
			{ name: "Download", text: "Read the text once more in the preview, then press Download JPG." },
		],
	},
	faqs: [
		{ question: "Is name and date on the photo compulsory for SSC or UPSC?", answer: "No. SSC takes a live photo, and the UPSC instructions do not ask for text on the picture." },
		{ question: "Which date should I print?", answer: "The one your notice names. For the day the photo was taken there is a DOP label, for a date of birth a DOB label." },
		{ question: "What font is used?", answer: "Bold Arial or the closest one on your device, in black on white." },
		{ question: "Can I print the text without a white strip?", answer: "No. Black letters on clothes are hard to read, so the strip is always there." },
		{ question: "The letters look tiny. Why?", answer: "The name is long for this width, so it was made smaller to fit. Shorten it to first name and surname, or choose a wider picture." },
	],
	seoDescription: "Add a name and date strip to a photo, below it or over it, at an exact pixel size and 20 to 50 KB. Check first which exams really ask for it.",
};
