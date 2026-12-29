import type { ManualToolContent } from "../../tool-manual-content";

// Sizes below were read from the tool with a 900 x 1200 px phone photo.
export const content: ManualToolContent = {
	whatItIs: `Crop a picture by dragging a frame over the part you want, or type the exact size and position in pixels. Everything inside the frame is cut out at full resolution, and a JPG is saved as a JPG, a PNG as a PNG.

A new photo opens with the frame around its middle, at 80% of the width and height. On a phone photo of 900 × 1200 pixels that is 720 × 960. If you then type 600 for Width and Height and 0 for both distances, you get the top left 600 × 600 pixels, and the saved file measures exactly that.

## Fixed shapes

Shape locks the proportions, so the frame keeps them however you pull it. Common reasons to pick one:

- 1:1 for profile pictures and product photos
- 4:5 for a tall post, and for 8 × 10 inch prints
- 2:3 for 4 × 6 inch prints
- 16:9 for slides, video covers and wide banners

Custom ratio takes any pair of numbers. 5:7 fits a 5 × 7 inch print, and 35:45 matches a photo of 35 × 45 mm.

## Cropping to an exact pixel size

A ratio alone does not decide how many pixels come out. For a file of exactly 1080 × 1350, choose 4:5, place the frame, and enter 1080 under Then resize to this width. The height follows from the shape. If your frame is smaller than 1080 pixels wide, the picture is enlarged and gets softer, so check the size shown above the download button.

## What is lost and what is not

Cropping throws away the area outside the frame and leaves the pixels inside as they were. A JPG has to be compressed again when it is saved, which changes colors by an amount you will not see at the default quality of 92%. Save as PNG if you plan to edit the file further.

Some photo apps only hide the cropped part and keep it in the file. Here the cut area is gone: the download is a new file made from the frame, without the camera's small preview picture and without location data.

## Tilted photos

Turn and flip buttons sit under the picture. There is no straighten slider on this page; the Image Rotator has one that turns a photo in steps of half a degree.`,
	features: [
		"Drag the frame and its eight handles with a mouse, pen or finger",
		"Exact width, height, left and top in pixels",
		"Eight fixed ratios from 9:16 to 16:9, the photo's own shape, or a ratio you type",
		"Optional resize of the cropped part to a set width",
		"Quarter turns and mirroring without leaving the page",
		"Arrow keys move the frame, and Shift with an arrow key resizes it",
	],
	howToUse: {
		name: "How to crop an image",
		steps: [
			{ name: "Open the picture", text: "Drop it on the page, or paste a screenshot." },
			{ name: "Pick a shape", text: "Leave Shape on Free, or choose a ratio such as 1:1 square or 9:16 story." },
			{ name: "Place the frame", text: "Drag inside it to move it and pull a white square to resize it. Type numbers under Width, Height, From the left and From the top if you need them exact." },
			{ name: "Save", text: "Check the size above the button, then press Download cropped photo." },
		],
	},
	faqs: [
		{ question: "Does cropping lower the quality?", answer: "The part you keep is not scaled, so it stays as sharp as it was. It has fewer pixels in total, which shows only if you print or display it larger than before." },
		{ question: "How do I crop to 1080 × 1080?", answer: "Choose 1:1 square, set the frame, and enter 1080 in Then resize to this width." },
		{ question: "Can I crop on a phone?", answer: "Yes. The handles have a touch area larger than the white squares you see, and the page does not scroll while you drag one." },
		{ question: "Why is my file still large after cropping?", answer: "PNG files of photos are big whatever you cut. Set Save as to JPEG or WebP, or lower Quality." },
		{ question: "Can I crop a circle?", answer: "Not here, because the frame is always a rectangle. The Circular Image Crop tool saves round pictures with transparent corners." },
		{ question: "Which pictures can I open?", answer: "JPG, PNG, WebP and HEIC, and other types your browser can show, up to 64 million pixels." },
	],
	seoDescription: "Crop a picture by dragging a frame or typing exact pixels. Fixed shapes from 1:1 to 16:9, full resolution, and the file type stays the same.",
};
