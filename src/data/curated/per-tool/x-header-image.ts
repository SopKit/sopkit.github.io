import type { ManualToolContent } from "../../tool-manual-content";

// 1500 x 500 and the 60 px warning: help.x.com/en/managing-your-account/
// common-issues-when-uploading-profile-photo, read 30 December 2026.
export const content: ManualToolContent = {
	whatItIs: `Make a header for your X (Twitter) profile at the recommended 1500 × 500 pixels, with the parts marked that will not be visible.

Three things eat into that space. X says that about 60 pixels at the top and at the bottom may be cut off, depending on screen and browser. And your profile photo sits over the lower left. What is left for words is a field of roughly 980 × 340 pixels, from the middle to the right. Your text is placed there from the start.

## Reading the preview

Striped bands at the top and bottom are the 60 pixels from X's own help page. The striped circle is an estimate, as X gives no measurements for the photo. It is drawn at about a quarter of the header's width. If you hide the guides, you see the file as it will be saved.

## What to put there

- One line that says what you post about. Your name is already printed below the header.
- An address or a date is fine, but it cannot be clicked. Put links in the bio.
- A quiet photo often does more than text. Landscapes, desks and stages work, group photos do not, because someone always ends up behind your profile picture.

## Photos in a 3:1 frame

The shape is extreme. A 1600 × 1200 photo keeps its full width but only 44% of its height. Drag it up or down to choose the strip. With an upright 3:4 photo it is only a quarter.

## Matching colors

The profile photo has no border of its own in this preview. If your photo and the header share the same color, the photo disappears into it. A header a few shades darker or lighter than the edge of the photo avoids that.

After uploading, open your profile once on a phone and once on a computer. Both crop slightly differently.`,
	features: [
		"Exact 1500 × 500 output",
		"Marks 60 px at the top and bottom, and the area of the profile photo",
		"Keeps text to the right of the photo by default",
		"Photo strip can be moved up and down with the mouse, a finger or the arrow keys",
		"JPEG of about 50 KB for the starting design",
	],
	howToUse: {
		name: "How to make a Twitter header",
		steps: [
			{ name: "Write your line", text: "Change Headline, and use Second line for your site or leave it empty." },
			{ name: "Choose a picture or colors", text: "Drop a wide photo, or set Background and Glow." },
			{ name: "Move the photo", text: "Drag until the subject is clear of the striped circle and bands." },
			{ name: "Save and upload", text: "Press Download 1500 × 500, then choose Edit profile on X and replace the header." },
		],
	},
	faqs: [
		{ question: "Why is my Twitter header cropped?", answer: "The header area changes with the window, so X trims the top and bottom. Keep about 60 pixels there free of anything important." },
		{ question: "Which formats can I upload?", answer: "JPG, PNG or a still GIF. Animated headers are not supported." },
		{ question: "Can I put text at the left?", answer: "Not over the photo. Align text moves the words inside the free field only, which begins to the right of the circle." },
		{ question: "Does the same file work as a LinkedIn banner?", answer: "No. LinkedIn uses 4:1 (1584 × 396) and a larger profile photo. Use the page made for it." },
		{ question: "Is 3000 × 1000 sharper?", answer: "X recommends 1500 × 500 and processes what you send. Larger uploads bring no promised gain." },
	],
	seoDescription: "Make a 1500 × 500 X (Twitter) header. Shows the 60 px that can be cut off and the area behind your profile photo, and keeps text clear of both.",
};
