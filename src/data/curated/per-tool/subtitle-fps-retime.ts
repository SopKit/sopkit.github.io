import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Repair subtitles that drift: right at the start and seconds off at the end. This happens when the film and the file were made for different frame rates. All times are stretched or shortened by the same factor.

## Why files drift

Cinema films run at 24 frames a second. For television in Europe and India, they are often played at 25, so a film of two hours is almost five minutes shorter. A subtitle file made for one version does not fit the other.

- 25 to 23.976 is the most frequent case. The text runs away before the voice, more and more
- 23.976 to 25 is the opposite
- 24 to 23.976 differs by only 3.6 seconds per hour

## Finding the numbers

The frame rate of your video is shown in VLC under Tools, Codec Information. The one of the file is seldom written anywhere. Take two spoken lines, one near the start and one near the end, and compare the distance between them in the video and in the file. If the video takes 1.043 times as long, the file is made for 25 and the video has 23.976.

Enter the rate of the file as Original frame rate and the rate of the video as Target frame rate. An hour at 25 becomes 1:02:33.754 at 23.976.

## Fixed difference as well?

First correct the rate, then compare again, and move the rest with the time shifter. In the other order, the shift would be stretched too.`,
	features: [
		"Any two frame rates, decimals included",
		"SRT and WebVTT",
		"Exact to a millisecond",
		"Texts and settings stay unchanged",
		"Reads a file or pasted text",
	],
	howToUse: {
		name: "How to fix subtitle drift",
		steps: [
			{ name: "Open the subtitle file", text: "SRT or VTT." },
			{ name: "Enter the rate of the file", text: "For example 25." },
			{ name: "Enter the rate of the video", text: "For example 23.976." },
			{ name: "Run and check the end", text: "Press Run Subtitle FPS Retime and look at one of the last lines." },
		],
	},
	faqs: [
		{ question: "What if the text is off by the same amount everywhere?", answer: "Then use the time shifter and not this tool." },
		{ question: "Is 23.976 the same as 24000/1001?", answer: "Yes, rounded. Over two hours, the difference is far below a tenth of a second." },
		{ question: "What about 29.97?", answer: "That rate is used for American television. Films in it are slowed down by repeated frames, so the subtitles usually fit without a change." },
		{ question: "Does it change the frame rate of my video?", answer: "No. It changes only the subtitles." },
	],
	seoDescription: "Fix subtitles that drift out of sync: convert SRT or VTT times between frame rates such as 25 and 23.976. Exact to a millisecond.",
};
