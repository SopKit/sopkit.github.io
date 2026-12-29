import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Get a copy of a video without any sound. Choose the file, press Run Remove Audio from Video, and download the silent version. The new file has no sound track at all, so nobody can turn the volume back up.

That is the difference from turning the sound off in an app: there, the voices often stay in the file and only a setting says not to play them. If you want to hide a conversation in the background, a name that was called out, or music you may not use, the sound has to be gone from the file.

We ran a 10 second clip of 1280 x 720 pixels with sound through it and opened the result in a file inspector. It had one video track, no audio track, the same picture size, and ran for 10.0 seconds from the first frame to the last.

## What it does to the picture

The browser plays the video and records the picture again, which takes as long as the video lasts. The size in pixels stays the same. Video bit rate opens at 0 and then follows the original file, so the loss is hard to see. If your video has fine detail, such as small text on a screen, type a higher number.

The frame rate opens at 30 per second. Set it to 60 for sport or games recorded at 60. A lower number than the original makes movement less smooth, so for normal use leave it alone.

## Before you share it

- Watch the copy once with the volume up. You should hear nothing, and the player should show no sound track or a crossed-out speaker.
- Lips can still be read, and subtitles that are part of the picture stay.
- Send the new file and not the original. The two have similar names: the copy ends in -muted.

## When you want other sound instead

To put music or a voice-over on the video, you do not need this step first. The tool for replacing the audio takes the video and the new sound together. To keep the sound and throw away the picture, extract the audio instead.`,
	features: [
		"The result contains no sound track",
		"Same width and height as the original",
		"Bit rate follows the original file unless you set one",
		"Preview on the page before you download",
		"The original file stays as it is",
	],
	howToUse: {
		name: "How to remove sound from a video",
		steps: [
			{ name: "Choose the video", text: "Drop it on the box or click to browse." },
			{ name: "Leave the settings", text: "The defaults keep size and quality. Choose MP4 under Container if the copy must play on every device." },
			{ name: "Run it", text: "Press Run Remove Audio from Video. It takes about as long as the video." },
			{ name: "Check and download", text: "Play the copy with the volume up, then press Download." },
		],
	},
	faqs: [
		{ question: "Can the sound be brought back?", answer: "Not from the copy. It was never recorded into the new file. Your original still has it, so keep that one private." },
		{ question: "Can I mute only a part of the video?", answer: "Not here, the whole video becomes silent. For one part you need a video editor where the sound can be cut." },
		{ question: "Why does muting take so long?", answer: "The picture is recorded again at playing speed. Desktop programs can copy it without that step, which is faster for very long videos." },
		{ question: "Will a silent video still play in chat apps and on websites?", answer: "Yes. Many apps even start silent videos by themselves. Some treat a short one like a GIF." },
		{ question: "Does it also remove the place and date stored in the file?", answer: "The copy is a new recording, so the camera data of the original is not carried over. Things visible in the picture stay, of course." },
	],
	seoDescription: "Make a copy of a video with no sound track at all, so the audio cannot be turned back on. Same picture size; takes as long as the video plays.",
};
