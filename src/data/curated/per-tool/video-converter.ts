import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert a WebM or MOV video to MP4, or an MP4 to WebM, without uploading it. Add the video, look at the formats your browser can save, choose one and press Convert video.

## Which formats go in and out

Going in: whatever your browser can play. That covers MP4 with H.264 and WebM nearly everywhere. MOV files from an iPhone open in Safari, and in other browsers when the phone recorded in H.264. MKV works in Chrome and Edge for common codecs. AVI, WMV and FLV do not open in a browser at all, so they need a desktop program such as HandBrake or VLC.

Coming out: WebM and MP4, as far as the browser can write them. The line under Convert to names them together with the codecs inside, for example WebM with VP9 and Opus, or MP4 with H.264 and AAC. Firefox has only offered WebM so far. The file name always matches the content; you will not get a WebM with .mp4 at the end.

## MP4 with Opus sound

Some browsers put Opus sound into an MP4 because they have no AAC encoder. Such files play in browsers, VLC and most new phones, but some televisions and older editors show the picture without sound. If the line says Opus and you need the widest support, convert in Safari, or in Chrome on Windows or a Mac, where AAC is usually available.

## How long it takes

The video is played once and recorded in the new format, so ten minutes of film take ten minutes. For a two-hour film a desktop converter is the better choice. For a clip it is quicker than installing one.

## A test run

A WebM of 6.01 seconds, 640 × 360 pixels and 208 KB became an MP4 with H.264 of 153 KB. All 180 frames arrived, and sound and picture stayed together to within 0.03 seconds.

## Size and quality

Converting never improves a picture. Like the original keeps the bit rate of the source, which hides the loss in normal viewing. To shrink a file, go down a step in Picture size first, for example from 1080p to 720p, and only then lower the bit rate. In upright videos 720p refers to the width, so they do not come out smaller than you expect.`,
	features: [
		"Shows the real formats and codecs of your browser before you start",
		"MP4 is always H.264, never VP9 under a false name",
		"Keeps the size, frame rate and bit rate of the source by default",
		"Scales down to 1080p, 720p, 480p or 360p",
		"Shows progress, remaining time and a Cancel button",
		"Can leave the sound out",
	],
	howToUse: {
		name: "How to convert a video to MP4 or WebM",
		steps: [
			{ name: "Choose the video", text: "Drop it on the box. If it plays in the preview, it can be converted." },
			{ name: "Pick the format", text: "Select MP4 or WebM under Format. Only what your browser can write is listed." },
			{ name: "Adjust if you like", text: "Leave the other settings for a plain conversion, or lower Picture size for a smaller file." },
			{ name: "Convert and save", text: "Press Convert video, keep the tab open until the bar is full, then download." },
		],
	},
	faqs: [
		{ question: "Can I convert AVI to MP4 here?", answer: "No. Browsers cannot open AVI, whatever a website promises about it. HandBrake does it free of charge on Windows, Mac and Linux." },
		{ question: "Why is MP4 missing from the list?", answer: "Your browser cannot record it. Firefox is the usual case; Chrome, Edge and Safari can." },
		{ question: "Is there a limit on the file size?", answer: "None is set. The source is read from disk while it plays, and only the finished file sits in memory." },
		{ question: "Are subtitles and several sound tracks kept?", answer: "No. You get the picture and the sound track that plays." },
		{ question: "How do I get an MP3 from a video?", answer: "Use Extract Audio, which works much faster than playing time." },
	],
	seoDescription: "Convert WebM or MOV to MP4, or MP4 to WebM, in your browser. See which formats and codecs it can really write before you start. No upload.",
};
