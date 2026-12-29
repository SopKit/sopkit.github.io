import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `NEET (UG) wants three pictures as JPG: your passport photo (10 KB to 200 KB), your signature (10 KB to 100 KB), and the finger and thumb impressions of both hands (10 KB to 200 KB). Each has its own tab here.

The figures come from the NEET (UG) 2026 Information Bulletin, the latest one published when we checked. The 2027 bulletin may change them.

## You cannot correct these files later

NTA opens a short correction window for some form fields, but the bulletin leaves the images out of it. A blurred thumbprint or a signature in the wrong box stays in your application. Before you press Submit, open each finished file on your phone and look at it at full size.

## The photo

- 80% of the picture is your face, with ears visible.
- White background and no mask.
- Taken after 1 January 2026, for the 2026 exam.
- Color or black and white, both are allowed.
- Spectacles only if you wear them all the time.
- No Polaroid and no computer-made picture.

The last point matters if you planned to let an app invent a suit or a white wall. Stand in front of a real one instead.

## Finger and thumb impressions

Among the seven exams we read rules for, only NEET wants the prints of both hands. Press each finger lightly on an ink pad, then on plain white paper, left hand and right hand. Too much ink fills the lines and leaves a black blot. Photograph the sheet from directly above in daylight.

The tab cuts away blank paper around the prints but does not whiten the rest, since cleaning could wipe out faint ridges. Our test print came out at 1000 × 700 pixels and 189 KB, close to the 200 KB limit, because fine lines need the space.

## What about 4 × 6 inches?

The bulletin also mentions a postcard-size photo, 4 × 6 inches. That one is a print: you paste it on the proforma that comes with the admit card and bring it to the center. It is not uploaded. Order it at a photo shop together with a few passport prints from the same session, so that all pictures match.

## No pixel size, on purpose

Websites quote many pixel numbers for NEET. The bulletin contains none, only KB and the words "passport size". This page starts with 413 × 531 pixels, which is 3.5 × 4.5 cm at normal print quality, and lets you change it.`,
	features: [
		"Separate tabs for photo, signature and finger prints",
		"KB ranges from the 2026 bulletin already filled in",
		"Oval guide for a face that fills most of the frame",
		"Impressions are not whitened unless you ask for it",
		"Checks the two top corners for a white background",
		"Opens JPG, PNG, WebP and iPhone HEIC files",
	],
	howToUse: {
		name: "How to make the NEET image files",
		steps: [
			{ name: "Passport photo tab", text: "Add your picture, zoom so the head fills the oval, and download the JPG." },
			{ name: "Signature tab", text: "Add a picture of your signature on white paper. Empty paper is cut away." },
			{ name: "Finger prints tab", text: "Add the photographed sheet with both hands. Use Turn 90° if it lies on its side." },
			{ name: "Look at all three", text: "Zoom in on each file and make sure ridges, letters and eyes are sharp before you submit." },
		],
	},
	faqs: [
		{ question: "What is the NEET photo size in KB?", answer: "10 KB to 200 KB, as JPG or JPEG. The signature may be 10 KB to 100 KB." },
		{ question: "Can I wear a white shirt in the NEET photo?", answer: "The bulletin does not forbid it. A darker shirt still separates better from the white background." },
		{ question: "Can I change my NEET photo after submitting?", answer: "The 2026 bulletin gives no correction for the uploaded images, so treat the first upload as final." },
		{ question: "Do left and right hand impressions go in one file?", answer: "The bulletin asks for left and right hand finger and thumb impressions with one size limit for the file. Follow the box in the form if it shows two." },
		{ question: "Which certificates are PDF?", answer: "Category, Class 10, disability and address documents, each from 50 KB to 300 KB." },
		{ question: "Is a live photo taken as well?", answer: "Yes. The form captures one and compares it with your Aadhaar record." },
	],
	seoDescription: "Resize the NEET (UG) photo to 10-200 KB, the signature to 10-100 KB and the finger prints to 10-200 KB. Rules from the 2026 bulletin, no upload.",
};
