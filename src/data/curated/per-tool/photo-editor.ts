import type { ManualToolContent } from "../../tool-manual-content";

// Example run: 900 x 1200 px phone photo, turned, straightened by 3 degrees, square crop,
// color strength 0, sharpness 40, one text and one logo; saved at 840 x 840 px.
export const content: ManualToolContent = {
	whatItIs: `Edit a photo in your browser: crop and straighten it, correct light and color, write on it and add a logo, all in one place and with undo. You see every change on the photo, and only the finished version is saved, once, at full resolution.

The four tabs can be used in any order, and you can go back to each until you download.

- Crop has a frame with handles, fixed shapes, quarter turns, mirroring and a straighten slider.
- Adjust holds brightness, contrast, color strength, warmth, sharpness and blur.
- Text places lines you can drag, in five font styles with an outline, shadow or box.
- Picture puts a logo or a second photo on top, in any size and opacity.

## One photo, all four tabs

A phone photo of 900 × 1200 pixels was turned a quarter to the right, leveled by 3 degrees and cut to a square. Color strength at 0 made it black and white, and Sharpness went to 40. A title and a logo came last and were dragged to opposite corners. The saved JPG measured 840 × 840, which is what a square loses to the tilt, and looked like the preview.

## Why one editor instead of four small tools

A JPG is compressed again with every save. If you crop in one program, brighten in the next and add text in a third, the photo goes through that three times. Here it happens once. You can also change your mind about the crop after placing the text: the words stay where they were on the photo.

## When a single tool is quicker

If you only want to cut a photo to exact pixels, the Image Cropper has position fields for it. Photo Enhancer adds an automatic correction. For a stack of pictures with blend modes and masks, or a PSD file, open the Image Layer Editor. To cover a name or a face, use Blur & Redact.

## Not included

There is no brush, no healing tool, no background removal and no filter collection. Nothing is stored between visits either: closing the page discards the edit, so download before you leave and keep the original.`,
	features: [
		"Crop, color, text and logo in one editor",
		"Undo and Redo for every step, with a slider drag counted as one",
		"Straightening up to 45 degrees without empty corners",
		"Text and pictures stay in place when you change the crop later",
		"One save at the end, so a JPG is compressed only once",
		"Handles, texts and logos can be moved by touch and by keyboard",
	],
	howToUse: {
		name: "How to edit a photo",
		steps: [
			{ name: "Open a photo", text: "Drop it or choose it from your device. The Crop tab is open first." },
			{ name: "Crop and level", text: "Pick a Shape, drag the frame and use Straighten if the horizon is off." },
			{ name: "Correct the colors", text: "Go to Adjust and move the sliders. Reset colors brings back the original look." },
			{ name: "Add words or a logo", text: "Use Add text in the Text tab, or drop a file in the Picture tab, then drag it to its place." },
			{ name: "Download", text: "Check the size shown below the button and press Download photo." },
		],
	},
	faqs: [
		{ question: "Do I need an account?", answer: "No. Open a photo and start." },
		{ question: "Does it put a watermark on my photo?", answer: "No. The only text or logo on the picture is what you add." },
		{ question: "Can I edit photos on my phone?", answer: "Yes. The tools sit below the photo on a small screen, and the frame, texts and logos can be dragged with a finger." },
		{ question: "How do I make a photo black and white?", answer: "Open Adjust and set Color strength to 0. A bit more contrast usually helps." },
		{ question: "Can I continue an edit tomorrow?", answer: "No, the steps are not saved. The Image Layer Editor can store a PSD with separate layers if you need that." },
		{ question: "How large can the photo be?", answer: "Up to 64 million pixels and 16,384 per side. On older phones, very large photos may take a few seconds to save." },
	],
	seoDescription: "Crop, straighten, adjust colors, write text and add a logo in one editor with undo. The photo is saved once, at full size, without a watermark.",
};
