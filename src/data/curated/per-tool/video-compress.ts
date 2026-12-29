import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make a video file smaller by lowering its picture size and its bit rate. Choose the file, keep the settings or change them, and press Run Compress Video. The browser plays the video once and records it again at the lower quality, without sending it to a server.

Because it plays the whole video, the job takes about as long as the video lasts. A two-minute clip needs two minutes. If you switch to another tab, the work stops and goes on when you come back, so nothing is lost but time. For films and long lectures a desktop program is the better choice.

## What to expect

We ran a 10 second test clip of 1280 x 720 pixels through it with the settings the page opens with. The file went from 3.41 MB to about 600 KB, a sixth of the size, at 720 x 406 pixels. Edges looked soft, and fine patterns showed blocks. That is the price of 420 kbps, and it is fine for a chat message but not for a video you want to keep.

Compressing cannot be undone, so do not delete the original before you have watched the result.

## Work out the bit rate you need

The size of a video depends on its length and its bit rate, and on nothing else. To hit a limit, use this sum:

- Take the limit in megabytes, multiply by 8,000, and divide by the length in seconds. That is the total in kbps.
- Take off about 100 for the sound.
- Type the rest under Video bit rate (kbps), a little lower for safety.

For example, a mail with a 25 MB limit and a video of 4 minutes: 25 times 8,000 is 200,000, divided by 240 seconds gives 833 kbps. Less the sound, that leaves about 730. Type 680.

## Which picture size goes with it

A low bit rate on a large picture looks worse than the same rate on a small one, because each pixel gets less. As a rough guide:

- 400 to 600 kbps: 640 to 720 pixels wide
- 1,000 to 1,500 kbps: 960 to 1280 pixels wide
- 3,000 kbps and more: 1920 pixels wide

Maximum width and height are limits. The proportions stay as they were, and a small video is not enlarged.

Frame rate matters less than people expect. At a fixed bit rate the file does not get smaller, but each frame gets more data and looks cleaner. 12 or 15 is enough for slides or a screen recording, while sport looks jerky below 25.

## WebM or MP4

Auto gives you WebM in most browsers. It plays in current browsers and on Android, but some TVs, older iPhones and video editors refuse it. Choose MP4 under Container if you do not know where it will be played. If your browser cannot write MP4, the page says so.

If the result is bigger than the original, the original was already compressed harder than your setting. Lower the bit rate below the one it has, or leave it as it is.`,
	features: [
		"Sets picture size, bit rate and frame rate separately",
		"Writes WebM, or MP4 in browsers that can record it",
		"Keeps the proportions and never enlarges",
		"Sound can be kept or dropped",
		"Shows the finished size and plays the result before you save it",
	],
	howToUse: {
		name: "How to compress a video",
		steps: [
			{ name: "Choose the video", text: "Drop the file on the box, or click to browse." },
			{ name: "Set the limits", text: "Change Maximum width (px), Maximum height (px) and Video bit rate (kbps), or keep 720 and 420 for a small file." },
			{ name: "Pick the container", text: "Choose MP4 if the file is for a phone, a TV or an editor." },
			{ name: "Run it and wait", text: "Press Run Compress Video and keep the tab open and in front until the result appears." },
			{ name: "Watch, then save", text: "Check the end as well as the beginning, then press Download." },
		],
	},
	faqs: [
		{ question: "Why does it take so long?", answer: "The browser has to play the video in real time to record it. A one-minute video takes about a minute, whatever its size in megabytes." },
		{ question: "Can I compress without losing quality?", answer: "Not here. Every re-encoded video loses something. With a bit rate close to the original you may not see it, but you will not save much either." },
		{ question: "How large a file can I open?", answer: "There is no fixed limit. The file is read from your disk while it plays, and only the smaller result is held in memory." },
		{ question: "Why is the result a WebM file?", answer: "That is what Auto chooses when the browser supports it. Set Container to MP4 and run it again if you need that." },
		{ question: "What if my computer cannot play the video smoothly?", answer: "The recording pauses while playback stalls and goes on afterwards, so the end is not cut off. Some frames may be missing. A smaller picture size helps." },
	],
	seoDescription: "Shrink a video by setting its width, bit rate and frame rate in your browser. It runs at playing speed, so a one-minute clip takes about a minute.",
};
