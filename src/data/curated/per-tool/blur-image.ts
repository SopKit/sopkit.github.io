import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This page blurs a whole picture evenly. Enter a radius in pixels, press Blur image, and download a soft version for a website background, a slide, a phone wallpaper or a thumbnail behind text.

It is not a way to hide private information. We blurred a phone number with digits about 30 pixels tall. At radius 4 anyone could read it, and at the default of 6 it could still be made out. Even stronger blur leaves traces that software can compare with possible texts. Cover names, numbers and faces with a solid box, and save that as a new file.

## What the radius does

The tool uses a Gaussian blur, and the radius is its standard deviation, the same number as in the CSS blur() function. Each pixel becomes a weighted average of its neighbors, and pixels up to about three times the radius away still count a little.

Look at a hard edge between black and white, blurred with radius 6. About six pixels into the black side the value is 36 out of 255, right at the edge it is close to 128, and by 18 pixels away the blur is gone. So the soft zone is about six times as wide as the number you type.

## Choosing a radius for your picture

The number counts pixels of the photo, not of your screen. Radius 6 makes a 600-pixel image very soft, but is hardly visible on a 4000-pixel phone photo shown small. As a rule of thumb, take a share of the width:

- About 0.2%: takes away noise and fine texture, for example before a posterize or threshold step.
- About 1%: clearly soft, shapes still recognizable. Good behind a headline.
- 3% and more: only patches of color remain. Good for wallpapers and video backgrounds.

## Edges and transparency

Simple blur code mixes in emptiness from outside the picture, and the border turns dark or see-through. Here the outermost pixels are repeated outward, so the border keeps its color and a photo stays fully opaque. A logo with a transparent background gets a soft outline without a black fringe.

## Smaller files for the web

A blurred picture has little detail to store. A 4000 × 2667 JPG of 982 KB came out as 362 KB with radius 40, at quality 90. For a background you can shrink it as well, because nobody can see the lost pixels.

## Only the background?

This tool has no selection. It cannot keep a person sharp and blur what is behind. For that you need a portrait mode, a background remover, or an editor with layers: put a cut-out of the person on top of the blurred copy.`,
	features: [
		"Radius from 0.1 to 200 pixels",
		"Gaussian blur, matching the number in CSS blur()",
		"Borders stay opaque and do not darken",
		"No dark fringe around cut-outs and logos",
		"Calculated by the page itself, so it also works in browsers without canvas filters",
		"Several photos with one setting",
		"Output as JPG, PNG or WebP, by default like the original",
	],
	howToUse: {
		name: "How to blur an image",
		steps: [
			{ name: "Add the picture", text: "Drop it on the Images box or paste it." },
			{ name: "Enter a radius", text: "Type about 1% of the picture's width in Blur radius (px): 40 for a 4000-pixel photo." },
			{ name: "Blur it", text: "Press Blur image and check the preview." },
			{ name: "Try again or save", text: "Change the number and press the button again, or press Download." },
		],
	},
	faqs: [
		{ question: "Is it safe to blur a name or a card number?", answer: "No. Use a solid box instead. Blurred text can sometimes be read or worked out, especially if the font is known." },
		{ question: "Can I sharpen a blurred photo back to normal?", answer: "Not really. Sharpening adds contrast to edges that are left, but detail averaged away does not return." },
		{ question: "How do I blur a background for text?", answer: "Use about 1 to 2% of the width as the radius, then darken the picture slightly so white text stands out." },
		{ question: "Can I blur just one area?", answer: "No, the whole image is blurred. Use a pixelate tool for a single area that is not confidential." },
		{ question: "Why does my result look less blurred than in another app?", answer: "Apps do not all count the radius in the same way. Here it is the standard deviation of the blur, and the blur reaches about three times as far." },
		{ question: "Will it upload my photo?", answer: "No. The blur is calculated on your device." },
	],
	seoDescription: "Blur a whole image by an exact radius in pixels, for backgrounds and wallpapers. Clean borders, small files, and a clear warning about hiding text with blur.",
};
