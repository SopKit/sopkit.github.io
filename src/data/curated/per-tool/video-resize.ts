import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make a video smaller in pixels, for example from 4K to 1080p or from 1080p to 720p. Enter the largest width and height you want, press Resize video, and the picture is fitted inside without distortion.

## Limits, not exact sizes

The two numbers form a frame. The video shrinks until it fits, and its shape stays the same. With 1280 and 720:

- 1920 × 1080 becomes 1280 × 720
- 3840 × 2160 becomes 1280 × 720
- An upright 1080 × 1920 becomes 406 × 720

The last line catches many people out. For upright videos swap the numbers: 720 wide and 1280 high gives 720 × 1280.

A video that already fits is left at its size. Nothing is ever enlarged, because bigger pixels do not bring back detail.

## Smaller file as well

Fewer pixels need less data, and the page lowers the bit rate to match when Video bit rate is 0. Our sample had 1280 × 720 pixels, 8 seconds and 5.9 million bytes. Limited to 640 it came out at 640 × 360 with 1.6 million, a little over a quarter.

If only the file size matters, for an email limit perhaps, go through Compress Video instead, where you set the bit rate yourself.

## Which size makes sense?

- 1080p: large screens, YouTube
- 720p: websites, presentations, sending to a phone. On a phone screen few people see the difference
- 480p: many clips on one page, slow connections
- 360p: previews, video notes

Text in screen recordings suffers first. Do not go below 720p if people have to read it.

## Good to know

- Width and height are rounded to even numbers, as H.264 and VP9 expect
- A video from an old camera with non-square pixels is saved with the size you see in the player
- To get a certain shape, such as a square, crop instead. Resizing never cuts anything off

The video is played once from beginning to end to be recorded in the new size. A strong computer does not speed that up, but a weak one may drop frames with 4K sources. If the result stutters, close other programs or set Frame rate to 24.`,
	features: [
		"Fits the video into a frame of your size and keeps its shape",
		"Never enlarges a small video",
		"Bit rate follows the new size by itself, or you set it",
		"Handles landscape, portrait and square clips",
		"Up to 4096 pixels per side",
	],
	howToUse: {
		name: "How to resize a video",
		steps: [
			{ name: "Add the video", text: "Drop it on the page. Its present size is shown by Video Metadata, if you need it." },
			{ name: "Enter the limits", text: "Fill in Maximum width and Maximum height. For portrait clips the height is the larger one." },
			{ name: "Resize", text: "Press Resize video and wait for one full playback." },
			{ name: "Compare", text: "The line under the player shows the new size in pixels and the bytes before and after." },
		],
	},
	faqs: [
		{ question: "Can I turn 720p into 1080p?", answer: "No, this page only makes videos smaller. Enlarging adds pixels but no detail, and any player does that by itself." },
		{ question: "How do I set an exact size such as 800 × 600?", answer: "Crop to 4:3 first, then resize with 800 and 600 as limits." },
		{ question: "What size should I use for WhatsApp?", answer: "1280 × 720 is a safe choice for a chat. WhatsApp compresses videos itself, so a larger one gains little." },
		{ question: "Does 0 for one side mean automatic?", answer: "Enter a large number such as 4096 for the side that should not limit the picture." },
		{ question: "Is the sound changed?", answer: "It is encoded again at a normal quality. Its length and pitch stay the same." },
	],
	seoDescription: "Scale a video down to 1080p, 720p or your own limits without distorting it. The bit rate follows the new size, so the file gets smaller as well.",
};
