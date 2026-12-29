import type { ManualToolContent } from "../../tool-manual-content";

// Limits: help.x.com (profile photo), linkedin.com/help/linkedin/answer/a549049,
// support.google.com/youtube/answer/10456525. Read 30 December 2026.
export const content: ManualToolContent = {
	whatItIs: `Make a profile picture from a photo or from your initials, and see it at the small round size in which other people will meet it. You get a square of 800 × 800 or 400 × 400 pixels, or a circle with clear corners.

## Judge it at 40 pixels

Next to the large preview are two round ones, 96 and 40 pixels wide. The smaller one is about what appears beside a comment or in a chat list. At that size a full-body photo is a smudge, while a face that fills two thirds of the circle is still recognised.

If your face gets lost, raise Zoom and drag the photo until the eyes sit slightly above the middle. If hair or chin touch the dashed circle, zoom out again.

## No photo at hand

Leave the photo out, or press Remove photo, and up to four characters are drawn instead, on a background of two colors. This suits work accounts, test users, bots and teams who want a matching set. Give everyone the same Glow and change only Background.

## What the sites ask for

- X recommends 400 × 400 and takes up to 2 MB.
- LinkedIn needs at least 400 × 400 and accepts files up to 8 MB.
- YouTube shows channel pictures at 98 × 98 and accepts up to 15 MB.

800 × 800 meets all three. The 400 size is useful for older forums and intranets with a small upload limit.

## Square or circle

Upload the square wherever a site rounds the picture for you, and that is nearly every network. A ready-made circle can get a visible rim there. The version with clear corners is meant for places that show pictures as they are, such as a slide or an email signature. The file is a PNG, because JPEG has no transparency. In the test, a photo cut to 800 pixels round was 188 KB.

If you want the largest possible circle from a photo, or a ring around it, the circle crop page offers both.`,
	features: [
		"Round previews at 96 and 40 pixels next to the full picture",
		"Initials with a two-color background when there is no photo",
		"800 × 800 and 400 × 400 output",
		"Square JPEG, PNG or WebP, or a round PNG with clear corners",
		"Zoom to 400%, drag, and arrow keys for small steps",
		"Notice when the photo has too few pixels for the size",
	],
	howToUse: {
		name: "How to make a profile picture",
		steps: [
			{ name: "Add a photo or initials", text: "Drop a photo, or type into the field Initials, used when there is no photo." },
			{ name: "Frame the face", text: "Raise Zoom and drag the picture inside the dashed circle." },
			{ name: "Check the small previews", text: "Can you recognise the person at 40 px? If not, zoom in further." },
			{ name: "Choose the shape", text: "Leave Shape of the file on Square for social networks." },
			{ name: "Download", text: "Pick the size, press Download and upload the file to your account." },
		],
	},
	faqs: [
		{ question: "Which size should a profile picture have?", answer: "800 × 800 is a good general answer. Sites reduce it, and it is large enough for those that show a bigger version when clicked." },
		{ question: "Can it remove the background of my photo?", answer: "No. The photo is only cropped and scaled. Use a background remover first, then bring the result here." },
		{ question: "Does it make AI portraits?", answer: "No. Your face is not changed, smoothed or generated." },
		{ question: "Why are my initials off when I use small letters?", answer: "Letters such as g and p hang below the line. Capital letters look more centered." },
		{ question: "Is my photo sent anywhere?", answer: "No. It is opened and cropped by your browser and stays on your device." },
	],
	seoDescription: "Make a profile picture from a photo or initials. See it round at 96 and 40 px, then save 800 × 800 or 400 × 400, square or with clear corners.",
};
