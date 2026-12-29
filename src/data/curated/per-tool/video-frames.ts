import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Save pictures from a video at full resolution: one exact moment, or one picture every so many seconds. Add the video, set the time and the interval, and press Save frames.

## One picture or a series

For a single frame, enter its time under Start and 0 for the interval. For a series, enter the distance between pictures. The defaults take one picture per second, up to ten.

The number of pictures is the length divided by the interval, rounded up. A clip of six seconds with an interval of 1 gave six pictures, taken at 0, 1, 2, 3, 4 and 5 seconds, each with the full 640 × 360 pixels of the video. The time is part of the file name, such as clip-3.00s.png, so they sort in the right order.

## Finding the best frame

Pause the video in a player near the moment and note the time. Then take five pictures around it with an interval of 0.1 and pick the sharpest. Movement blurs single frames, and a tenth of a second later a hand or a face may be still.

One frame of a normal video lasts 0.033 seconds. An interval below that returns the same picture twice.

## Better than a screenshot

A screenshot has the size of the player on your screen, sometimes with its buttons. This page takes the frame from the video itself, so a 4K video gives pictures of 3840 × 2160 pixels, about 8 megapixels, on a small laptop too.

More than the video contains is not possible. A single frame is weaker than a photo of the same size, because video compression removes fine detail. Pictures right after a scene change are often the worst ones.

## PNG, JPEG or WebP

- PNG: no further loss, large files. Right for screen recordings with text and for editing
- JPEG: about a tenth of the size, right for photos of people and landscapes
- WebP: smaller again, for websites

## Common uses

A thumbnail for YouTube, a still for a report, single steps of a sports movement, pictures for training an image model, or slides from a recorded lecture. For slides an interval of 20 to 30 seconds catches most of them.`,
	features: [
		"Any time with decimals, or a fixed interval",
		"Pictures in the resolution of the video",
		"PNG, JPEG or WebP",
		"Up to 100 pictures in one run",
		"Time of each frame in its file name",
		"Phone videos come out upright",
	],
	howToUse: {
		name: "How to extract frames from a video",
		steps: [
			{ name: "Choose the video", text: "Drop it on the box." },
			{ name: "Set the time", text: "Enter Start in seconds. For 1:20 type 80." },
			{ name: "Set the interval", text: "Fill in One picture every. Use 0 for a single frame, and raise Most pictures for a long series." },
			{ name: "Save", text: "Pick the format, press Save frames and download the ones you like." },
		],
	},
	faqs: [
		{ question: "How do I extract every single frame?", answer: "Enter 0.033 for a 30 fps video and 100 pictures, which covers about three seconds. For a whole film, FFmpeg on a computer is the right tool." },
		{ question: "How can I get all pictures at once?", answer: "When there are several, the page offers one download for all of them." },
		{ question: "Why does the frame differ slightly from the time I entered?", answer: "The page shows the frame that is visible at that time. It may have started up to one frame earlier." },
		{ question: "Can I save a frame from a YouTube video?", answer: "Only from a file on your device. Download your own videos from YouTube Studio." },
		{ question: "What is the difference to video thumbnails?", answer: "That page puts many small pictures on one sheet. This one saves separate full-size files." },
	],
	seoDescription: "Save frames from a video as PNG, JPEG or WebP in full resolution. Pick an exact second or take a picture every few seconds, up to 100 at a time.",
};
