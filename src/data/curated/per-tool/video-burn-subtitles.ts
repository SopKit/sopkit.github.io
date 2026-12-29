import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Write the lines of an SRT or VTT file into the picture of a video, so that everyone sees them without switching anything on. Add the video and the subtitles, press Burn in subtitles, and download the captioned clip.

## Burned in or as a separate file?

Burned-in captions are part of the picture. They show up in Instagram, WhatsApp, on a TV at a fair and in any player. They cannot be switched off, translated or corrected later.

A separate SRT is better for YouTube, Vimeo and most course platforms: viewers choose the language, search engines read the text, and a typo is fixed in a minute. Burn in when the place where the video will be shown does not accept subtitle files.

## How the lines look

White letters stand on a dark, slightly transparent strip at the bottom, readable on bright and dark scenes. Long lines are wrapped at about 86% of the width. Caption size is a percentage of the picture height, so 6 looks the same on 720p and 4K. For upright phone videos 3 or 4 is better, since the picture is narrow and 6 leaves room for only a few words per line.

Colours and italics from the file are left out. Emoji and scripts such as Devanagari, Arabic or Chinese appear if your device has a font for them, which nearly all have.

## Tested to the last line

We used a six-second clip with one line from 1.0 to 2.5 and another from 4.0 to 5.9 seconds. Both appeared in time, the last one right before the end, and the picture between them was clean. The finished clip was as long as the original.

## If the times do not fit

Subtitles that are all two seconds late, or that drift apart during the film, should be corrected before you burn them. The subtitle time shifter moves all of them, and the retiming page helps when the frame rate differs.

If no line falls inside the length of the video, the page says so and does not start. In most cases the wrong file was chosen.

## Without a file

You can also type into Or paste SRT or WebVTT. The smallest valid block is a number, a time line such as 00:00:01,000 --> 00:00:03,000, and the text below it. Leave an empty line before the next block.`,
	features: [
		"Reads SRT and WebVTT, from a file or pasted",
		"Dark strip behind the text for contrast",
		"Text size relative to the picture, from 2 to 20%",
		"Wraps long lines and shows several lines at once",
		"Non-Latin scripts through the fonts of your device",
		"Warns when the subtitles do not belong to the video",
	],
	howToUse: {
		name: "How to burn subtitles into a video",
		steps: [
			{ name: "Add the video", text: "Drop it on the first box." },
			{ name: "Add the subtitles", text: "Drop the .srt or .vtt on the second box, or paste the text." },
			{ name: "Set the size", text: "Start with a Caption size of 6 for landscape and 4 for portrait." },
			{ name: "Try a short part", text: "For a long film, trim a minute first and check the look." },
			{ name: "Burn them in", text: "Press Burn in subtitles and wait for one playback." },
		],
	},
	faqs: [
		{ question: "Can burned-in subtitles be removed again?", answer: "No, they replace the picture behind them. Keep the original video." },
		{ question: "Can I change the font or the colour?", answer: "No, the style is fixed: white, half bold, on a dark strip. An editor such as Aegisub with an ASS file offers more." },
		{ question: "Where do I get an SRT file?", answer: "YouTube Studio lets you download the captions of your own videos, and many transcription programs export SRT." },
		{ question: "Does it create subtitles from speech?", answer: "No, you need the text with its times." },
		{ question: "Why does it take as long as the video?", answer: "Every frame gets its text drawn on it while the video plays, and is then recorded." },
	],
	seoDescription: "Burn SRT or VTT subtitles into a video so they show in every player and app. Set the text size, paste or upload the file, and save the clip.",
};
