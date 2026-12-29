import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Cut one part out of a video and save it as a new file. Type the second where the part starts and the second where it ends, press Run Trim Video, and download the clip. The original file is not changed and does not leave your device.

## Finding the right seconds

This page has no timeline to drag. Open the video in any player, pause at the two points and read the time. Convert minutes to seconds: 1:20 is 80, and 2:05 is 125. Decimals work, so 80.5 is fine.

End set to 0 means the end of the file. That makes the most common jobs short:

- Cut off the beginning: Start 12, End 0
- Cut off the ending of a 90 second video: Start 0, End 75
- Keep the middle: Start 80, End 125

We checked the cut with a test clip that shows its own time in the picture. Asked for 2 to 6 seconds, the result ran for 4.0 seconds, its first frame showed 2.000 and its last one 6.000.

## Exact cuts, but not a perfect copy

There are two ways to trim a video. Some programs copy the data without touching it. That is quick and loses nothing, but the cut can only fall on certain frames, often two or more seconds apart, so you get a bit too much or a frozen start.

This page plays the chosen part and records it again. The cut falls where you asked for it, to within a frame or two. The price is a small loss of quality and a waiting time equal to the length of the part. To keep the loss small, Video bit rate opens at 0, which uses the same rate as the original file. Raise it to one and a half times that if you still see a difference.

Only the part you keep is played. Twenty seconds from the middle of a one-hour lecture take twenty seconds, not an hour.

## Things to know before you start

- The result is WebM with Auto. Choose MP4 under Container if the clip goes into a video editor, a presentation or an older phone.
- Upright phone videos keep their direction.
- One part per run. For two parts, run it twice and put the clips together with the video joiner.
- Subtitle tracks and chapter marks inside the file are not copied.
- Your browser must be able to play the file. If it opens in a browser tab by double click, it will work here.`,
	features: [
		"Start and end in seconds, with decimals",
		"Cuts at the frame you ask for, not at the next key frame",
		"Same bit rate as the original unless you change it",
		"Waits while the tab is hidden, so no part goes missing",
		"Saves WebM, or MP4 where the browser can record it",
		"Sound can be left out in the same step",
	],
	howToUse: {
		name: "How to trim a video",
		steps: [
			{ name: "Open the video", text: "Drop the file on the box, or click to browse." },
			{ name: "Enter the times", text: "Fill in Start (seconds) and End. Leave End at 0 to keep everything after the start." },
			{ name: "Run it", text: "Press Run Trim Video and wait for as long as the part lasts." },
			{ name: "Check and save", text: "Play the clip on the page, then press Download." },
		],
	},
	faqs: [
		{ question: "How do I cut a piece out of the middle?", answer: "Make two clips, one before and one after the piece, and join them. This page keeps one part per run." },
		{ question: "Why is the trimmed file not smaller in proportion?", answer: "The clip is recorded again, and the browser does not hit the bit rate exactly. Short clips and quiet scenes can end up above or below their share." },
		{ question: "Can I trim an MP4 and get an MP4?", answer: "Yes, in browsers that can record MP4. Choose MP4 under Container. If yours cannot, the page tells you." },
		{ question: "Can I use it on a phone?", answer: "Yes. Keep the screen on until it is done, because the browser stops playing when the phone locks." },
		{ question: "Does it add a watermark or limit the length?", answer: "Neither. The only limit is time, since the part is played once, and the memory for the finished clip." },
	],
	seoDescription: "Cut a part out of a video by typing the start and end in seconds. The cut lands on the frame you ask for; it takes as long as the part plays.",
};
