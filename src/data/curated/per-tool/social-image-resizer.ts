import type { ManualToolContent } from "../../tool-manual-content";

// The ZIP figures are from a 1600 x 1200 px JPEG run through the tool.
export const content: ManualToolContent = {
	whatItIs: `Fit one photo to the sizes that Instagram, X, LinkedIn, YouTube, Facebook and Pinterest use, one at a time or all together as a ZIP. You decide whether the photo is cropped or shown whole.

A 1600 × 1200 photo turned into 22 files in the test, about 1 MB as JPEGs in total, each named after the network and its pixel size.

## Crop or whole photo

Fill the picture and crop covers the canvas and cuts what does not fit. How much goes depends on the two shapes. From that 4:3 photo, a square keeps 75%, a 9:16 story 42%, and a LinkedIn banner only a third.

Show the whole photo cuts nothing and leaves space at two sides. Blurred copy of the photo fills it in a way that looks deliberate, and Background color gives a plain border.

## Keep the subject in the frame

Drag the picture in the preview, or focus it and use the arrow keys. The position is remembered as a share of the photo, so a face you moved to the left third stays in the left third in the other sizes too. Look at the extreme shapes, the story and the banners, before you save the ZIP. One position rarely suits both.

## Small photos

The tool says so when a photo has to be enlarged, and by how much. Up to about 120% hardly shows. At 200% the result looks soft on any screen. The 4K thumbnail and the channel banner need the largest originals: 3840 and 2560 px wide.

Resizing never brings back detail, and some networks compress your upload once more. Start from the camera file, not from a copy that was already sent through a chat app.

## This is not for exact kilobytes

The files come out under each network's upload limit where one is published. If a form asks for a photo of 50 KB or a size in centimeters, use the resizers made for that.`,
	features: [
		"22 target sizes with the network's own limits next to them",
		"One ZIP with every size from a single photo",
		"Crop with drag, arrow keys and zoom up to 400%, or no crop at all",
		"Blurred or single-color fill for the empty sides",
		"Tells you when a size enlarges the photo",
		"Opens JPG, PNG, WebP and HEIC photos",
	],
	howToUse: {
		name: "How to resize a photo for social media",
		steps: [
			{ name: "Add the photo", text: "Drop it, paste it or choose it from your device." },
			{ name: "Choose the first size", text: "Pick a network and shape under Size." },
			{ name: "Position it", text: "Drag the preview, or switch How the photo fits to Show the whole photo." },
			{ name: "Save", text: "Press Download for this size, or All 22 sizes as ZIP." },
		],
	},
	faqs: [
		{ question: "What size works everywhere?", answer: "None fits all, but 1080 × 1350 is accepted uncropped in posts on Instagram, LinkedIn and X." },
		{ question: "Can I resize several photos at once?", answer: "Not here. The batch crop and batch resize tools take many photos and one target size." },
		{ question: "Will the network crop my picture again?", answer: "Not a post in one of the listed shapes. Headers and banners are still cropped differently from screen to screen, which the striped areas show." },
		{ question: "Does it keep the location data in my photo?", answer: "No. The new file is drawn from the pixels only, so camera and GPS details are left behind." },
		{ question: "Can I enter my own width and height?", answer: "The list is fixed. For free dimensions use the general image resizer." },
	],
	seoDescription: "Resize a photo for Instagram, X, LinkedIn, YouTube, Facebook and Pinterest. Crop it or keep it whole, and save one size or all 22 as a ZIP.",
};
