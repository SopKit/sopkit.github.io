import type { ManualToolContent } from "../../tool-manual-content";

// Sizes below come from a 1440 x 900 px capture run through the tool.
export const content: ManualToolContent = {
	whatItIs: `Turn a plain screenshot into a picture you can post: rounded corners, a soft shadow, a gradient or one-color background, and a caption above or below it. You can also put a simple Mac or Windows style title bar on top.

With the starting settings a 1440 × 900 capture becomes 1642 × 1102. The capture keeps every pixel. The extra 101 pixels on each side are the background, which is 7% of the width.

## Choosing the finished shape

Finished shape adds background until the whole picture has the ratio you pick, without cropping the capture. The same screenshot in Landscape 16:9 comes out at 1959 × 1102, ready for a slide or a video. In Square 1:1 with a Mac style bar it is 1642 × 1642.

A wide capture in a square leaves large bands above and below. That is a good place for a caption, or a reason to crop the capture to the part that matters first.

## The caption

Text goes on the background, never over the screenshot, so it cannot hide anything. Long lines wrap at the width of the capture, and a line break you type is kept. Caption size is a share of the width: 4% on a 1440 px capture is about 58 px tall.

White text needs a background that is dark enough. The pale second gradient color sits in the lower right, so a caption under the screenshot may read better with One color selected.

## Transparent background

Pick Transparent to place the rounded screenshot on your own slide or page. The shadow stays in the file as see-through pixels. Turn Shadow off if the place you paste it into adds one of its own.

## What it does not do

There are no arrows, boxes or blur here. Mark up or redact the capture first, then frame it. Blurring after framing is easy to forget, and names and email addresses in the corner of a screen are what people regret posting.

The page works on one picture at a time and makes a still image, not a video.`,
	features: [
		"Two-color gradient, one color or a transparent background",
		"Rounded corners and spacing set as a share of the width, so small and large captures look alike",
		"Optional Mac style or Windows style title bar",
		"Pads the picture to 16:9, 4:3, 1:1 or 4:5 without cropping",
		"Caption above or below the capture, with its own size and color",
		"Saves a PNG with the capture at its original resolution",
	],
	howToUse: {
		name: "How to make a screenshot look better",
		steps: [
			{ name: "Add the capture", text: "Paste it with Ctrl+V or Cmd+V, or drop the file on the upload area." },
			{ name: "Set the background", text: "Choose the type under Background and set one or two colors." },
			{ name: "Pick a shape", text: "Leave Finished shape on Fit to the screenshot, or choose the ratio of the place you will post it." },
			{ name: "Add a caption if you need one", text: "Type it in Caption (optional) and choose above or below." },
			{ name: "Save", text: "Press Make picture, look at the preview, then Download." },
		],
	},
	faqs: [
		{ question: "Will the text in my screenshot get blurry?", answer: "Not here. The capture is copied pixel for pixel into a larger PNG. It can still look soft where a site shrinks the picture to fit a column." },
		{ question: "How much space should I leave around it?", answer: "Between 5% and 10% of the width suits most captures. The shadow shrinks with the space, so below about 3% it is hardly visible." },
		{ question: "Why are the rounded corners missing?", answer: "Rounded corners only applies when Window around it is None. The Mac and Windows style bars have their own corner size." },
		{ question: "Can I add my logo?", answer: "No. Save the picture here, then add the logo in a photo editor or your slide program." },
		{ question: "Is the screenshot uploaded?", answer: "No. The browser draws the new picture on your device, and nothing is sent to a server." },
	],
	seoDescription: "Add a gradient background, rounded corners, a shadow and a caption to a screenshot. Pads to 16:9, 1:1 or 4:5 without cropping. Saves a full-size PNG.",
};
