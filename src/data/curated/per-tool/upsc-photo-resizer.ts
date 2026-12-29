import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `The UPSC form needs two JPG files from you: a photo of 20 KB to 200 KB named photo.jpg, and one picture of your signature written three times, 20 KB to 100 KB, named signature.jpg. This page makes both with the right names.

The numbers come from the sheet "Instructions for uploading photo and signature" on the UPSC application portal.

## The face must fill the picture

This is the rule most people miss. UPSC wants the face to cover at least 75% of the photo. Its sheet shows ten sample pictures, and two ordinary studio portraits with collar, tie and shoulders are marked "Rejected because face coverage is less than 3/4th of the photo". The accepted ones run from just above the hair to just below the chin, with both ears in view.

So a normal passport print will not do. Zoom in here until hair and chin almost touch the dashed oval. Do not go further: another sample is rejected because the ears are cut off.

Other reasons on the sheet are a face turned to the side, a tilted or upside-down picture, blur, shadows, uniforms, dark glasses, and a photo with a signature on it. The background should be plain white.

## Three signatures in one file

UPSC changed this too. Sign three times on plain white paper, one below the other, with a black pen and a clear gap between them. No ruled paper. Photograph all three together. The picture has to measure 350 to 500 pixels, which is why this page starts at 450 × 500.

## Our test with an upright phone picture

The test portrait had 3000 × 4000 pixels, 2.4 MB, and showed head and shoulders. Straight after opening it, the shoulders filled the lower half of the square, just like the rejected samples. With Zoom at 1.60 and Up or down at 40%, hair and chin met the oval and the collar was almost gone. The saved photo.jpg had 600 × 600 pixels and 133 KB. The picture of three signatures ended at 450 × 500 pixels and 41.9 KB.

## Which pixel size for the photo?

The current sheet gives none. An older FAQ on the portal allowed 350 to 1,000 pixels a side, and another one 550 to 1,000. A 600 × 600 picture satisfies both, so that is the starting value. The 350 × 350 button is there for people whose form still names that figure.

## After the upload

The portal then takes a live photo, by webcam or by a QR code on your phone, and compares it with the file. If they do not match, the form does not let you continue. Upload a recent picture that looks like you today, with the same beard, glasses and hair.

Some notices, such as Engineering Services 2027, still print 20 KB to 300 KB. A file under 200 KB meets both.`,
	features: [
		"Photo of 20 to 200 KB, saved as photo.jpg",
		"Triple signature of 20 to 100 KB, saved as signature.jpg",
		"Dashed oval that shows how close the face should be",
		"Zoom and drag, so an off-center face is not cut",
		"Background check that warns about colored or uneven walls",
		"Signature kept between 350 and 500 pixels",
		"Opens iPhone HEIC pictures",
	],
	howToUse: {
		name: "How to prepare photo and signature for UPSC",
		steps: [
			{ name: "Open the Photo tab", text: "Choose a sharp, front-facing picture taken against a white wall." },
			{ name: "Zoom until the head fills the oval", text: "Use the Zoom slider and drag the picture. Both ears must stay visible." },
			{ name: "Download photo.jpg", text: "Check that File size and Background say OK first." },
			{ name: "Switch to Signature × 3", text: "Add one picture of your three signatures. Blank paper is trimmed for you." },
			{ name: "Download signature.jpg", text: "Keep both names. The portal does not take files with other names." },
		],
	},
	faqs: [
		{ question: "What is the UPSC photo size in KB?", answer: "20 KB to 200 KB in JPG. Older pages say 300 KB, and one recent notice still does, but the portal sheet says 200 KB." },
		{ question: "Does UPSC need a 350 × 350 photo?", answer: "The current sheet names no pixel size. 350 was the lower limit in an older FAQ, so 600 × 600 is a safer choice and looks sharper." },
		{ question: "Why was my UPSC photo rejected for face coverage?", answer: "The picture shows too much body or wall. Crop it so the head fills nearly the whole frame, from hair to chin." },
		{ question: "How do I sign three times for UPSC?", answer: "One below the other on unlined white paper with black ink, with space between them, all in one picture." },
		{ question: "What if the browser saves photo (1).jpg?", answer: "Rename it to photo.jpg before you upload it. The extra number appears when an older download has the same name." },
		{ question: "Do I need a name and date on the photo?", answer: "The current instructions do not ask for it, and they say the photo must not be signed." },
	],
	seoDescription: "Make the two files UPSC asks for: photo.jpg of 20 to 200 KB with the face filling 75%, and signature.jpg with three signatures at 350 to 500 pixels.",
};
