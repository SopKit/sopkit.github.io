import type { ManualToolContent } from "../../tool-manual-content";

// 3840 x 2160, 2160 x 3840 for Shorts, 640 px and 50 MB:
// support.google.com/youtube/answer/72431, read 30 December 2026.
export const content: ManualToolContent = {
	whatItIs: `Make a YouTube thumbnail with a photo and a few large words, at the 3840 × 2160 pixels YouTube now asks for. The familiar 1280 × 720 and the upright 2160 × 3840 for Shorts are in the Size menu too.

Many guides still name 1280 × 720 and 2 MB. YouTube's help page has since moved to 4K, a minimum width of 640 pixels and files up to 50 MB, in JPG or PNG. The old size still works. It only looks softer on a television.

## Pick the size by your photo

A frame from a 1080p video is 1920 pixels wide. In a 4K thumbnail it is enlarged to 200%, which adds no detail. Choose 720p for such pictures. In the test a 1600 × 1200 photo needed 240% for 4K and no enlargement at 720p. The page tells you the figure for your own photo.

## Test it small

Many viewers meet your thumbnail at a width of about 360 pixels, less than a tenth of the 4K file. The automatic headline is up to 447 pixels high, which leaves 42 at that width, still easy to read. Text at half that size is where it gets hard. Step back from your screen or zoom the browser out to 25% to judge it.

- Three to five words. The video title stands beside it, so do not repeat it.
- One face or one object, large, away from the words.
- Keep the outline on when the photo is busy. It is switched on at the start here.

## The corner with the running time

YouTube prints the length of the video over the lower right corner. That spot is striped in the preview and the text area ends above it. Its exact size varies by device.

## Files

The starting design in 4K is 186 KB as JPEG and 6.0 MB as PNG. With a detailed photo JPEG grows to a few megabytes, which is well below the limit.`,
	features: [
		"3840 × 2160, 1280 × 720 and 2160 × 3840 for Shorts",
		"Shows by how much your photo is enlarged at each size",
		"Outlined headline up to 447 px high in 4K",
		"Marks the area of the video length label",
		"Darkening from 0 to 90% to separate text and photo",
		"No watermark and no account",
	],
	howToUse: {
		name: "How to make a YouTube thumbnail",
		steps: [
			{ name: "Add the picture", text: "Drop a photo or a frame saved from your video, and drag the subject to one side." },
			{ name: "Write three to five words", text: "Replace the Headline. Use Align text to put it on the free side." },
			{ name: "Adjust the contrast", text: "Move Darken the photo, or change Text color, until the words stand out." },
			{ name: "Choose the size", text: "Take 4K, or 720p if the page says that your photo is enlarged." },
			{ name: "Download", text: "Save as JPEG and upload it in the video's details in YouTube Studio." },
		],
	},
	faqs: [
		{ question: "Is 1280 × 720 still fine for a thumbnail?", answer: "Yes. It is twice the minimum width and has the right shape. 4K only pays off with a photo that has the pixels." },
		{ question: "How do I get a frame from my video?", answer: "Pause the video in your player at full size and take a screenshot, or use the frame extractor on this site." },
		{ question: "Can I use this for a playlist or a podcast?", answer: "The 16:9 sizes fit video and playlist pictures. Podcast covers are square, so take a square size from the social media image maker." },
		{ question: "Which font is used?", answer: "The extra bold weight of your device's standard font. There is no font menu." },
		{ question: "Can I make several versions to compare?", answer: "Yes. Save one, change the text or photo and save the next. The design stays on the page until you close it." },
	],
	seoDescription: "Make a YouTube thumbnail at 3840 × 2160, 1280 × 720 or upright for Shorts. Add a photo and outlined text, and see where the video length sits.",
};
