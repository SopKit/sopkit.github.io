import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Drop in a song, a voice recording or a video, press Draw waveform, and you get a picture of the whole sound as a PNG. You choose the size and the colours, and the background can be transparent for use on a poster, a video or a web page.

## Reading the picture

Time runs from left to right and the full width is the whole file. The height shows how far the sound swings: the taller, the louder. A stereo file is drawn as two bands, left on top.

- A flat line is silence. The thin centre line is always drawn, so a silent stretch does not look like missing data.
- A solid block that touches the top and bottom edges all the way is a very loud, heavily compressed recording. Look for clipping there.
- Short spikes that stand far above the rest are clicks, claps or a bumped microphone.
- One band flat and the other full means the sound is on one side only.
- A band that sits above or below its centre line has a constant offset, usually from faulty recording equipment.

Under the picture you find the length, the sample rate, the number of channels, the loudest point in dBFS and how much time one column of pixels covers.

## Choosing a size

Each column of pixels shows the lowest and the highest value in its slice of time. At the default 1,200 pixels, a 10.6-second test file gives 8.8 milliseconds per column. A four-minute song gives 200 milliseconds, which shows verses and choruses but no single beats. To see detail, trim the file to the part you care about or make the picture up to 8,000 pixels wide.

- Social media image: 1080 × 300
- Podcast player or web banner: 1600 × 200, one waveform, transparent
- Print: 4000 × 1000

## What it is not

The waveform tells you how loud and when, not which notes. Two songs with the same rhythm can look alike. For frequencies over time use Audio Spectrogram.

The picture is not an editor either: you cannot select or play from it here. And it is a PNG, made of pixels. Draw it at the size you need, because enlarging it later blurs the edges.`,
	features: [
		"PNG from 160 × 64 up to 8,000 × 4,000 pixels",
		"Free choice of waveform and background colour",
		"Transparent background for overlays",
		"One band per channel, or a single waveform for all channels",
		"Shows the loudest point and the time per pixel column",
		"Takes audio files and the sound of videos",
	],
	howToUse: {
		name: "How to make a waveform image",
		steps: [
			{ name: "Pick a file", text: "Add a recording under Audio or video file." },
			{ name: "Set size and colours", text: "Fill in Width and Height, then choose Waveform and Background, or switch on Transparent background." },
			{ name: "Decide on the bands", text: "Switch on One waveform for all channels if you want a single shape instead of left and right." },
			{ name: "Draw and save", text: "Press Draw waveform, check the picture and download the PNG." },
		],
	},
	faqs: [
		{ question: "Can I use the image in a video or on a website?", answer: "Yes. You made it from your own file, and there is no watermark. The transparent version can be laid over any background." },
		{ question: "Why does my waveform look like a solid bar?", answer: "The file is long and loud, so every column covers a lot of time and reaches almost full height. Use a shorter part or a wider picture." },
		{ question: "How do I see whether a recording is clipped?", answer: "A loudest point of 0.0 dBFS and flat tops along the edge are strong signs. Zoom in by trimming to a loud second and drawing it again." },
		{ question: "Can I get the waveform as SVG?", answer: "No, only PNG. For a large print, enter the full pixel size, up to 8,000 × 4,000." },
		{ question: "Does the height show loudness as we hear it?", answer: "Only roughly. It shows peaks, and a deep bass note can look taller than a voice that sounds louder." },
	],
	seoDescription: "Turn a song, voice recording or video into a waveform picture. Set the size and colours, use a transparent background and download a PNG.",
};
