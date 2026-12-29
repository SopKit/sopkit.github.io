import type { ManualToolContent } from "../../tool-manual-content";

// 2560 x 1440, the 1235 x 338 area at 2048 x 1152, and 6 MB:
// support.google.com/youtube/answer/10456525, read 30 December 2026.
export const content: ManualToolContent = {
	whatItIs: `Make a YouTube channel banner of 2560 × 1440 pixels with the name and schedule inside the part that every device shows. That part is a strip of 1544 × 422 pixels in the middle, outlined in the preview, and your text is fitted into it.

## One file, three crops

You upload a single picture. A television shows all of it, a computer a wide low band, and a phone only the centre of that band. The strip that survives everywhere is 60% of the width and 29% of the height, so less than a fifth of the area.

YouTube states the strip as 1235 × 338 pixels in a banner of 2048 × 1152, the smallest file it accepts. Scaled to 2560 × 1440, that is the figure used here. Older templates give 1546 × 423, which is the same thing rounded differently.

## Fill the rest, but with nothing you need

The area above and below the strip should not be empty, since it fills a television screen. Let a color, a pattern or the sky of a photo run through. Faces, logos and dates belong inside the dashed line.

If you use a photo, check its size. It has to be 2560 pixels wide to stay sharp, and a photo of 1600 × 1200 is enlarged to 160%. A 4:3 photo keeps three quarters of its height.

## What to write

1. The channel name, unless the profile picture already says it.
2. What a new visitor gets, in up to eight words.
3. When new videos come out, but only if you keep to it.

Leave web and social addresses out. They cannot be clicked in a picture, and YouTube has its own place for links on the channel page.

## Saving

YouTube takes banners up to 6 MB. As a JPEG the starting design needs 88 KB of that, as a PNG already 3.4 MB. A detailed photo saved as PNG can pass the limit, and the page then tells you to use JPEG.`,
	features: [
		"2560 × 1440 canvas with the 1544 × 422 strip outlined",
		"Headline and schedule are laid out inside the strip by default",
		"Alert when enlarged text grows beyond the visible part",
		"JPEG and WebP quality is lowered only if a file passes 6 MB",
		"Photo background with drag, zoom and darkening",
	],
	howToUse: {
		name: "How to make a YouTube banner",
		steps: [
			{ name: "Enter name and schedule", text: "Type the channel name in Headline and the rest in Second line." },
			{ name: "Set the background", text: "Choose Background and Glow, or add a photo that is at least 2560 px wide." },
			{ name: "Compare with the dashed line", text: "Whatever a phone visitor must see has to be inside it." },
			{ name: "Download", text: "Press Download 2560 × 1440 and upload the file under Customization in YouTube Studio." },
		],
	},
	faqs: [
		{ question: "Why does YouTube say my banner is too small?", answer: "The file must be at least 2048 × 1152 pixels. The one from this page is 2560 × 1440." },
		{ question: "Why is my banner zoomed in on the phone?", answer: "The app shows only the middle strip. Text outside the dashed line is cut off there." },
		{ question: "Where does the profile picture go?", answer: "Below or beside the banner, depending on the device. It is a separate file, for which the profile picture maker is the right page." },
		{ question: "Can I make a banner of 2048 × 1152?", answer: "Not here. The larger file has the same shape and is what YouTube recommends." },
		{ question: "How do I preview it on a television?", answer: "The upload window in YouTube Studio shows the crops for television, computer and phone before you publish." },
	],
	seoDescription: "Make a 2560 × 1440 YouTube banner. The 1544 × 422 strip that phones, computers and TVs all show is outlined, and your text is fitted into it.",
};
