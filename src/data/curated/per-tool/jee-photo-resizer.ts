import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `For JEE (Main) you upload a color photo of 10 KB to 200 KB and a signature of 10 KB to 100 KB, both as JPG. Put your picture in below and the finished file shows at once, with its size and pixels.

These limits are printed on page 8 of the JEE (Main) 2027 Information Bulletin, dated 24 October 2026. The same bulletin covers both sessions, and it gives 5 January to 3 February 2027 for the Session 2 form.

## Two photos, not one

The form asks for a scanned photo and also takes a live one. They have different jobs. The scanned photo is the file you make here. The live photo is taken by your webcam or phone while you apply, against a white background in good light, and you may repeat it if it turns out badly.

It helps to do both on the same day in the same clothes, in front of the same wall.

## Checklist for the scanned photo

- In color. Black and white is not mentioned for this exam.
- Face, ears included, takes up 80% of the picture.
- No mask, white background.
- Nothing cut off: hair, chin and both ears should be inside the frame.

## A landscape phone picture

We tried a wide picture, 4032 × 3024 pixels, with the person standing far to the left. The automatic middle crop cut the face in half, as any simple resizer would do. With Zoom at 2.10, Left or right at 15% and Up or down at 28%, the head filled the oval with both ears inside.

The file came to 413 × 531 pixels and 171 KB. One line stayed marked: the wall behind the person was blue, and the bulletin asks for white. No resizing cures that, so a new picture was needed.

## Which certificates come with it

The Class 10 certificate or mark sheet goes up as PDF, from 50 KB to 300 KB. Disability certificates have the same range, and so has a passport for candidates who are not Indian citizens. A photo of the paper saved as JPG will not be accepted in those boxes, so convert it to PDF first.

## Not for JEE (Advanced)

JEE (Advanced) is run by one of the IITs with a separate registration and its own brochure. We have not checked its photo rules, and this page does not claim to follow them. The same goes for state counselling and JoSAA forms: read their notice before you reuse a file.

## Common slips

- Uploading the signature in the photo box. The two previews in the form are small, so check the labels.
- Sending a screenshot of a photo. It carries black bars and too few pixels.
- Signing in capital letters or with a marker. Use an ordinary pen and the signature you will use in the exam hall.`,
	features: [
		"Color photo between 10 KB and 200 KB",
		"Signature between 10 KB and 100 KB on clean white",
		"Drag and zoom, so a face at the edge of a wide picture stays whole",
		"Warns when the framed part has too few pixels",
		"HEIC pictures from an iPhone work without converting",
		"Based on the 2027 bulletin, with the page numbers named",
	],
	howToUse: {
		name: "How to resize photo and signature for JEE Main",
		steps: [
			{ name: "Add your photo", text: "Use the Scanned photo tab. Wide pictures are fine; you choose the part to keep." },
			{ name: "Place the face", text: "Move the picture with your finger or the Left or right slider, then zoom in to the oval." },
			{ name: "Download the photo", text: "The button shows the final KB. Anything from 10 to 200 is allowed." },
			{ name: "Do the same for the signature", text: "The Signature tab trims the paper and centers the writing." },
		],
	},
	faqs: [
		{ question: "What is the JEE Main 2027 photo size?", answer: "10 KB to 200 KB in JPG or JPEG. The bulletin gives no pixel size; this page starts at 413 × 531 pixels." },
		{ question: "What is the JEE Main signature size?", answer: "10 KB to 100 KB in JPG or JPEG, clearly legible." },
		{ question: "Can I retake the live photo in the JEE form?", answer: "Yes. The official questions and answers for 2027 say it can be captured again before you go on." },
		{ question: "Is the photo with name and date needed for JEE Main?", answer: "The 2027 bulletin does not ask for a name or date on the photo." },
		{ question: "Can I use the same files for JEE Advanced?", answer: "Check its own brochure first. It is a separate registration and the limits may differ." },
	],
	seoDescription: "Make the JEE (Main) 2027 color photo 10-200 KB and the signature 10-100 KB. Drag to frame the face, see the finished size, and download the JPG.",
};
