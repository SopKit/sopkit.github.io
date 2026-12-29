import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn part of a video into an animated GIF. Open an MP4, WebM or MOV file, mark where the GIF should start and end, choose its size, and download the result. The video stays on your device: the browser plays it, and the page picks out the frames.

## Choosing the part

Play the video at the top and pause where the GIF should begin, then press Start here. Do the same with End here. You can also type times such as 12.5 or 1:05. The page suggests the first five seconds, and that is already long for a GIF. Most good ones are two to four.

## What makes a GIF big

A GIF has no real video compression, so a clip often comes out larger than the MP4 it was cut from. The page shows an estimate before you start, from a few sample frames of your own video. In our tests it was within 2 percent:

- First 5 seconds of a 1280 x 720 MP4, at 10 frames per second and 480 pixels wide: estimated 473 KB, finished 466 KB
- 5 seconds of a 640 x 360 WebM with the same settings: estimated 719 KB, finished 706 KB
- 2.5 seconds of an upright phone clip, 15 frames per second, 320 pixels high: 225 KB both times

Those were computer-made test clips with flat colours. Filmed video has grain and camera movement, so expect several times as much, and a rougher estimate when the clip changes a lot half-way.

If the number is too high, change one thing at a time in this order. Shorten the clip, since half the length is about half the size. Then lower Longest side: going from 480 to 320 removes more than half of the pixels. Last, reduce the frames per second. 10 looks fine for people and screens, and 6 is enough for a slide or a slow movement.

A steady camera helps more than any setting. Only the pixels that change are stored from one frame to the next, so a talking head in front of a still wall is small and a pan across a landscape is not.

## Colours and speed

Each frame can have 255 colours of its own. That is plenty for screens, drawings and most faces, but a sunset or a dark, smooth background may show bands. Very small colour changes between frames are left out to save space, which can leave faint specks where something moved.

GIF times are counted in hundredths of a second. At 15 frames per second a frame should last 6.67 hundredths, which cannot be written down. The page mixes frames of 6 and 7, so the clip runs at its true speed. Some converters round every frame the same way, and the result plays a few percent too fast or too slow.

## Limits

- One GIF can have up to 600 frames, which is 60 seconds at 10 per second.
- The longest side goes from 80 to 1,280 pixels, and a small video is never enlarged.
- There is no sound. The format cannot hold any.
- Your browser must be able to play the file. iPhone videos in HEVC often open only in Safari, and AVI files mostly do not open at all.

If the place you post to accepts MP4 or WebM, use the video itself. It looks better and is usually much smaller. A GIF is for places that take only images: many forums, e-mail programs, documents and chat tools.`,
	features: [
		"Reads MP4 and WebM in most browsers, and MOV where the browser can play it",
		"Start and end set from the preview or typed",
		"File size estimate before you convert",
		"1 to 30 frames per second at the true speed of the video",
		"Its own palette for every frame, up to 255 colours",
		"Progress count and a Cancel button for long clips",
	],
	howToUse: {
		name: "How to convert a video to a GIF",
		steps: [
			{ name: "Open the video", text: "Drop the file on the box at the top, or click it and choose one." },
			{ name: "Mark the part", text: "Pause the preview and press Start here and End here, or type the times." },
			{ name: "Set size and speed", text: "Fill in Frames per second and Longest side (pixels), and watch the estimated file size below." },
			{ name: "Convert", text: "Press Make GIF. When it is done, look at the result and press Download GIF." },
		],
	},
	faqs: [
		{ question: "Why is my GIF bigger than the video?", answer: "Video formats predict movement and store very little per frame. A GIF stores the changed pixels of each frame almost as they are, with much weaker compression." },
		{ question: "How do I get under a size limit?", answer: "Cut the length first, then the longest side, then the frames per second. The estimate changes with every setting, so you can reach the limit without converting again and again." },
		{ question: "Can I make a GIF from a YouTube or TikTok link?", answer: "No. This page works with video files you already have on your device, not with links." },
		{ question: "Does the GIF repeat?", answer: "Yes, without end. For a smooth loop, end the clip at a moment that looks like the beginning." },
		{ question: "Will an iPhone video work?", answer: "In Safari, yes. In other browsers it depends on whether they can play HEVC. If not, set the camera to Most Compatible in the iPhone settings for new videos." },
		{ question: "Is there a watermark?", answer: "No. The GIF contains only the frames of your video." },
	],
	seoDescription: "Turn part of an MP4 or WebM video into a GIF. Set start, end, frame rate and size, and see the file size first. Up to 600 frames, no upload.",
};
