import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Trim, crop, turn, mirror, speed up or mute one video, and save all the changes in a single pass. It is made for the quick fixes a clip needs before you send or post it, not for films with several tracks.

## One pass is better than five

Every time a video is saved again it loses a little sharpness. If you trim on one page, crop on the next and mute on a third, you pay three times. Here you set everything first and the video is encoded once.

## What each part does

Trim: drag the handles, or play the video and press Start here and End here at the right moment. Times can be typed as 75.5 or 1:15.5.

Crop: the shape buttons cut the largest square, 9:16, 4:5, 16:9 or 4:3 out of the middle. The part you keep is shown bright in the preview. To move it, take pixels from one side and give them to the other. For a person on the left of a 1920 × 1080 video, 9:16 fills in about 656 on the left and on the right; enter 200 and 1112 instead.

Turn and Mirror: a quarter turn fixes a video that lies on its side. Mirroring makes text in a selfie video readable again.

Speed: the voice keeps its pitch, so 1.25x or 1.5x stays natural.

## Tested with a counter

Our test video shows a number that goes up with every frame. Trimmed from 2 to 5 seconds with the 1:1 shape, it came out with 360 × 360 pixels and 3.00 seconds. The first frame was number 60 and the last one 150, which is right at 30 frames per second.

## What it does not do

There are no titles, no music track, no filters and no transitions, and it works on one clip at a time. SopKit has separate pages for joining clips, for subtitles and for replacing the sound. For anything with several layers, use a desktop editor: Shotcut and Kdenlive are free, and DaVinci Resolve has a free version.

## While it works

Saving takes as long as the finished clip plays. Do not switch to another tab in the meantime; the work stops there and goes on when you return. On a phone, keep the screen lit.`,
	features: [
		"Trim, crop, turn, mirror, speed and mute in one export",
		"Crop frame drawn over the preview",
		"Start and end taken from the playing video",
		"Six shapes and sizes to the pixel",
		"Keeps the frame rate and the look of the original",
		"Says which format your browser can save",
	],
	howToUse: {
		name: "How to edit a video in the browser",
		steps: [
			{ name: "Load the clip", text: "Drop one video on the box." },
			{ name: "Trim", text: "Set the start and the end with the slider, the time boxes or the two buttons." },
			{ name: "Crop and turn", text: "Press a shape such as 9:16 and correct the edges. Choose a turn if the video lies on its side." },
			{ name: "Set speed and sound", text: "Pick a speed, and switch off Keep the sound for a silent clip." },
			{ name: "Export", text: "Choose the format, press Save video and download the result." },
		],
	},
	faqs: [
		{ question: "Can I merge videos here?", answer: "No, this editor takes one clip. Video Joiner puts several together." },
		{ question: "Does it add a watermark?", answer: "No. The file contains your video and nothing else." },
		{ question: "Can I undo a change?", answer: "Yes, until you leave the page. Your file is never altered, so change a setting and save again." },
		{ question: "Which size should a Reel or a Short have?", answer: "9:16, best with 1080 × 1920 pixels. Cropping a landscape video of 1920 × 1080 gives 608 × 1080, which is less sharp than a video filmed upright." },
		{ question: "How can I cut out a part in the middle?", answer: "Save the part before it and the part after it as two clips and join them." },
	],
	seoDescription: "Trim, crop, rotate, mirror, speed up or mute a video in one pass, so it is encoded only once. Works in the browser, without upload or watermark.",
};
