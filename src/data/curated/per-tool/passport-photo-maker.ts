import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a phone picture into a passport size photo, either as a file to upload or as a sheet to print. Choose what it is for, place the face, and take the JPG or a print sheet with up to 8 photos on 4 × 6 inch paper or 30 on A4.

The page has four settings: Indian passport (630 × 810 pixels), OCI card (square, on a background that is not white), US visa (square, 600 × 600 pixels) and the ordinary 35 × 45 mm print for paper forms.

## Do you need a photo for an Indian passport at all?

If you apply inside India at a Passport Seva Kendra, no. Your picture is taken at the counter, and the official instruction booklet says a photograph is not required there. Photos are needed at the smaller speed post and district counters, where you bring a 4.5 × 3.5 cm print. A child under 4 is the other exception: bring a 45 × 35 mm print on a white background.

Applicants abroad are the ones who need a file. Indian missions ask for 630 × 810 pixels, in color, white background, with the face taking 80 to 85% of the picture.

## Printing passport photos at home or in a shop

From one portrait we made both sheets. The 4 × 6 inch sheet holds 8 photos and the A4 sheet 30, each 35 × 45 mm with 2 mm between them. The 4 × 6 file is 1200 × 1800 pixels at 300 DPI. Asking for 40 copies on A4 is refused with a message, because only 30 fit.


- Choose "Actual size" or 100% in the print window. "Fit to page" makes every photo a little too small.
- Glossy or matte photo paper of about 200 g/m² feels like a studio print.
- Cut along the thin gray line around each picture.
- Measure one with a ruler before you cut the rest: 35 mm wide, 45 mm high.

The PDF keeps the paper size, so a print shop cannot scale it by accident. The JPG suits photo kiosks that do not take PDF. Order it as a normal 4 × 6 inch print, without borders or automatic color correction.

## Taking the picture

- Stand half a metre in front of a plain wall, so your shadow falls behind you and not on it.
- Face a window. Switch off the ceiling lamp.
- Let another person hold the phone at the height of your eyes, about one and a half metres away.
- Mouth closed, eyes open, hair away from the eyes, glasses off.

## What this page will not do

It does not swap your background, smooth your skin or change your clothes. The Indian missions and the US State Department both refuse pictures altered with software. If the wall is wrong, take the picture again; the background line in the checklist tells you when it looks colored or uneven. Only if your image already has a transparent background can you choose the color behind it.

It also cannot judge likeness, expression or age of the photo. The officer who takes your application decides.`,
	features: [
		"Sizes for Indian passport, OCI card, US visa and 35 × 45 mm prints",
		"Print sheets for 4 × 6 inch, 5 × 7 inch and A4 at 300 DPI",
		"Counts the photos that truly fit, with room for scissors",
		"PDF with the exact paper size, or JPG for photo kiosks",
		"Head guide that changes with the document",
		"Warns about colored, dark or uneven backgrounds",
		"Leaves face and background unedited",
	],
	howToUse: {
		name: "How to make a passport size photo",
		steps: [
			{ name: "Set “Photo for”", text: "Pick the document. Size, KB limit and head guide change with it." },
			{ name: "Add a picture", text: "Use the original from the phone, not a copy sent through a chat app." },
			{ name: "Place the face", text: "Drag and zoom until hair and chin touch the dashed oval." },
			{ name: "Choose upload or print", text: "“File to upload” gives a JPG under the KB limit. “Sheet to print” fills a sheet of paper." },
			{ name: "Save", text: "For printing, take the PDF and set the printer to actual size." },
		],
	},
	faqs: [
		{ question: "What is passport photo size in pixels in India?", answer: "630 × 810 pixels for uploads through Indian missions. A 35 × 45 mm print at 300 DPI is 413 × 531 pixels." },
		{ question: "How many passport photos fit on a 4 × 6 print?", answer: "Eight photos of 35 × 45 mm, lying on their side with 2 mm between them. Only two of the 2 × 2 inch size fit." },
		{ question: "How many fit on A4?", answer: "Thirty at 35 × 45 mm, in five columns and six rows with a 5 mm edge." },
		{ question: "Why must the OCI photo not be white?", answer: "The OCI portal asks for a plain light background that is not white. Pale blue or light gray walls work." },
		{ question: "Can I wear glasses?", answer: "Better not. The Indian mission notice we read says to take them off to avoid reflections." },
		{ question: "My shop says the photo is blurred. Why?", answer: "The framed part was probably too small. The page warns when it had to enlarge the picture; step closer or use the main camera of the phone." },
	],
	seoDescription: "Make passport size photos: 630x810 px file for Indian missions, OCI and US visa squares, or a print sheet with 8 photos on 4x6 or 30 on A4.",
};
