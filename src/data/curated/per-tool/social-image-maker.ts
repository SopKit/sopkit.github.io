import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Design one picture with a headline and save it in the size each network wants. Choose from 22 sizes for Instagram, X, LinkedIn, YouTube, Facebook, Pinterest and link previews, and switch between them while your text, colors and photo stay in place.

This is the page for making a set. If you need one format only, the pages for a story, a banner or a thumbnail start with text and guides for that purpose.

## One message, several shapes

Write the headline once and step through the Size menu. The text is laid out again for every shape. On a LinkedIn banner, for example, it moves right to stay clear of the profile photo, and in a story it stays between the controls.

Save each size as you go. File names carry the network and the pixel size, such as instagram-square-1080x1080.jpg, so the set stays sorted. That file is 73 KB with the starting design. The same design as PNG is 1.1 MB.

## Where the guides come from

Striped areas may be hidden by a profile photo, a button or a crop. Dashed lines enclose what is always visible. The sizes were checked on the help pages of the networks in December 2026. No network publishes the exact spot of its profile photo, so those areas are estimates with some room to spare.

## Which size first

- A tall post fills more of a phone screen than a wide one. 4:5 works on both Instagram and LinkedIn.
- 1200 × 630 is for links, not for posts with a picture.
- Banners change rarely. Do them last, with the colors that worked in the posts.

## Limits

There is one headline and one smaller line, in your device's standard font. Logos, stickers and extra text blocks are not possible here. A photo can be moved and zoomed but not retouched. TikTok and Threads are not in the list.

Nothing is stored. When you close the page the design is gone, so note your colors if you want to come back to them.`,
	features: [
		"22 sizes for seven kinds of place, in one menu",
		"Text is fitted again to each shape, outside the areas that may be covered",
		"Live preview with guides that are not part of the saved file",
		"Photo with drag, zoom, blurred or colored borders and adjustable darkening",
		"Warns when text is too large or a photo is enlarged past its own pixels",
		"Reduces JPEG quality only when a network's upload limit makes it necessary",
	],
	howToUse: {
		name: "How to make images for several networks",
		steps: [
			{ name: "Write the message", text: "Fill in Headline and, if you like, Second line." },
			{ name: "Choose colors or a photo", text: "Set Background, Glow and Text color, or drop a photo." },
			{ name: "Go through the sizes", text: "Pick each network under Size, check the guides and move the photo where needed." },
			{ name: "Save each one", text: "Press Download. The button shows the size you will get." },
		],
	},
	faqs: [
		{ question: "Can I save all sizes at once?", answer: "Not with text, since each one deserves a look. The social image resizer saves a plain photo in every size as one ZIP." },
		{ question: "Can I use my brand font?", answer: "No. The text uses the standard font of your device, so the same design can look slightly different on a phone and a computer." },
		{ question: "What does Automatic text size mean?", answer: "The headline is made as large as the free area allows, up to a sensible maximum. The slider then changes that from 40% to 160%." },
		{ question: "How do I remove the glow?", answer: "Give Glow the same color as Background. With a photo in place it is not drawn at all." },
		{ question: "Do I have to credit this site?", answer: "No. There is no watermark, and the picture is yours to use." },
	],
	seoDescription: "Make post images, banners and thumbnails in 22 sizes from one headline and photo. Shows what a profile photo or button will cover. No watermark.",
};
