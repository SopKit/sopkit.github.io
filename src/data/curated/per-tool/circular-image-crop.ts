import type { ManualToolContent } from "../../tool-manual-content";

// Sizes below come from cropping a 1200 x 900 px photo in the tool; the saved
// files were compared with the source pixel by pixel.
export const content: ManualToolContent = {
	whatItIs: `Crop a photo into a circle and save it as a PNG with see-through corners. Drag the picture until the face sits in the ring, zoom if you need to, and the file you download matches the preview.

The first circle is the largest one that fits. A 1200 × 900 photo gives a circle 900 pixels across, cut from the middle, and saved at that size because Size of the saved picture starts on Full detail.

## Zoom and size pull against each other

Zooming in means fewer photo pixels end up in the circle. With the same 1200 × 900 photo:

- 100%: 900 px across
- 200%: 450 px
- 400%: 225 px

If you then ask for a 1024 px file, the tool warns that the circle covers only 225 pixels and that the result will look soft. Start from a larger photo in that case, or save a smaller circle.

Zooming out below 100% leaves empty space around the picture. At 60% the whole 4:3 photo fits inside the ring, corners included. The gaps are transparent unless you switch Empty space behind the photo to Color.

## A circle is a square file

Image files are rectangles. A round picture is a square one whose corners are transparent, and that has two consequences.

First, it has to be a PNG here. JPG cannot store transparency, so a circle saved as JPG gets white or black corners. If a website turns your PNG into a JPG after upload, you will see exactly that.

Second, for a profile picture you may not need a circle at all. Many sites take a square photo and round it themselves. If you upload a finished circle there, any mismatch shows up as a thin edge. Use the circle where nothing does the rounding for you: a slide, a CV, an email signature, a poster, a sticker or your own web page.

## The ring

Border ring draws a colored band inside the edge of the circle, up to 12% of its width. It covers the outer part of the photo, so leave a little room around the head.`,
	features: [
		"Saves the largest circle your photo allows without enlarging, or a fixed 128 to 1024 px",
		"Transparent corners, or any solid color behind the photo",
		"Drag, arrow keys or the slider to position and zoom from 50% to 800%",
		"Warns when the chosen size is larger than the detail inside the circle",
		"Optional colored ring around the edge",
		"The saved file is drawn from the same numbers as the preview, so nothing shifts",
	],
	howToUse: {
		name: "How to crop a picture into a circle",
		steps: [
			{ name: "Open the photo", text: "Drop a JPG, PNG, WebP or HEIC file on the upload area." },
			{ name: "Place it in the circle", text: "Drag the photo, or select it and use the arrow keys. Move Zoom to go closer. Center and reset takes you back to the start." },
			{ name: "Pick the size and background", text: "Keep Full detail for print or design work, or choose a fixed size for the web. Set the empty space to Transparent or Color." },
			{ name: "Save", text: "Press Download circle PNG. The file name includes the size, for example photo-circle-900px.png." },
		],
	},
	faqs: [
		{ question: "Why does my round picture have white corners?", answer: "The program or site you put it in does not show transparency, or converted it to JPG. Try it on a colored slide to see whether the corners are really there." },
		{ question: "How do I crop a circle in the middle of a photo?", answer: "That is the starting position. The circle is centered and as large as the shorter side of the photo." },
		{ question: "What size should a round logo or avatar be?", answer: "Save at least twice the size it is shown at, so it stays sharp on phone screens. For a 128 px avatar that means 256 px." },
		{ question: "Can I make an oval?", answer: "No, only true circles. A photo with the wrong proportions is cropped, never squeezed." },
		{ question: "Can I print the circle?", answer: "Yes. Keep Full detail and divide the pixels by 300 to get inches: 900 px prints 3 inches, or 7.6 cm, across at 300 DPI." },
	],
	seoDescription: "Crop a photo into a circle with transparent corners. Drag and zoom, add a ring, and save a PNG at full detail or from 128 to 1024 px.",
};
