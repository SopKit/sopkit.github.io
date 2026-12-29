import type { ManualToolContent } from "../../tool-manual-content";

// Checked with three photos (JPEG, JPEG, WebP): the zip held the same three types at full size.
export const content: ManualToolContent = {
	whatItIs: `Add a watermark to photos: your name, a copyright line or a logo, in a corner or repeated over the whole picture. You can stamp a full set with the same mark, see each photo before you save, and get the set back as one zip file.

The text starts as © Your name in white at 60% opacity in the bottom right corner. It takes up 30% of the width of the photo, whatever that width is, so a 6000 pixel camera file and an 800 pixel web copy end up looking alike.

## Corner or pattern

A mark in the corner hardly disturbs the picture, and anybody can crop it off. It works as a signature: people who like the photo can find you.

Repeated over the whole photo places slanted copies everywhere. It is ugly on purpose, and right for proofs that a client has not paid for yet. Bring Opacity down to 15 to 25% there, and use Space between copies to loosen the pattern.

Between the two sits a single large mark in the center at low opacity. It covers the subject, so cutting it away would ruin the photo.

## What a watermark can and cannot do

It tells viewers who made the picture and makes careless copying less likely. It does not stop someone with a retouching program, and software that fills in the area behind a mark is easy to find. If you want to prove that a photo is yours, the original file from the camera is worth more. Keep it, unmarked, and hand out the stamped copy. Once downloaded, the mark is part of the pixels and there is no way to take it back out here.

## Logos

Use a PNG with a transparent background. A logo on a white square covers a white square of your photo, too. Small logos are enlarged to the share you set and turn blurry, so start from one that is at least as wide as it will appear: 30% of a 4000 pixel photo is 1200 pixels.

White text gets a thin dark outline and dark text a light one, which keeps it legible on both sky and shadow.`,
	features: [
		"Text or logo, in nine positions or repeated over the photo",
		"Size and distance set as a share of the picture, so mixed photo sizes match",
		"Opacity from 5 to 100% and any angle from -90 to 90 degrees",
		"Many photos in one run, delivered as a zip",
		"Preview of every photo with its mark before you save",
		"Each photo keeps its own resolution and file type",
	],
	howToUse: {
		name: "How to watermark photos",
		steps: [
			{ name: "Add your photos", text: "Drop one or more. The arrows under the preview step through them." },
			{ name: "Make the mark", text: "Stay on the Text tab and type your name, or open the Logo tab and choose a file." },
			{ name: "Place it", text: "Choose a Position, then set the size, Opacity, Angle and Distance from the edge." },
			{ name: "Download", text: "Press the button at the bottom. A single photo is saved as it is, several come as watermarked-photos.zip." },
		],
	},
	faqs: [
		{ question: "How do I type the copyright sign?", answer: "It is already in the box when the page opens. On Windows you can also hold Alt and type 0169, and on a Mac press Option and G." },
		{ question: "What opacity is best for a watermark?", answer: "50 to 70% for a small mark in a corner, 15 to 25% for a pattern across the picture. Look at it on a bright and on a dark photo from your set." },
		{ question: "Can I remove a watermark with this?", answer: "No. The tool only adds them." },
		{ question: "Does the watermark change my originals?", answer: "No. You download new files with -watermarked in the name, and the ones on your disk stay as they are." },
		{ question: "Can every photo have different text?", answer: "All photos in a run share one mark. Save the first group, change the text and add the next." },
		{ question: "Why is my short text not as wide as I set it?", answer: "Letters stop growing at a quarter of the photo's height, otherwise two initials would fill the picture." },
	],
	seoDescription: "Put your name or logo on one photo or a whole set. Nine positions or a repeated pattern, with size, opacity and angle. Sets download as a zip.",
};
