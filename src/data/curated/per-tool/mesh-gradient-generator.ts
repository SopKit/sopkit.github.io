import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make a background of soft, blended colours by placing up to eight colour spots, then copy it as CSS or save it as a wallpaper in PNG or SVG. Drag the numbered handles in the preview to move the spots.

## What a mesh gradient is on the web

In drawing programs a mesh is a net of points, each with its own colour. CSS has no such thing. What designers call a mesh gradient on websites is a stack of round gradients that fade out, one above the other, over a base colour. The code from this tool is exactly that, and nothing else is needed:

radial-gradient(circle at 20% 8%, #9c49eb, #9c49eb00 60%)

A circle around a point 20% from the left and 8% from the top, purple in the middle, fading to the same purple with no opacity. The first spot in the list lies on top.

## CSS for a website, PNG for everything else

The default design is 266 characters of CSS. Saved as a PNG of 1920 × 1080 it was about 2.5 MB, and with some grain about 4 MB. So use the code on a page, and the picture for a desktop, a phone, a slide or a social post. Sizes for those are in the list Image size, 4K and an upright phone screen among them. Own size goes up to 4096px on each side.

## Getting a good one

- Take three or four colours. Neighbours on the colour wheel blend cleanly; opposites turn grey where they meet
- Put the spots near the edges or corners and leave the middle calm, since that is where the text goes
- Let the spots differ in size. Equal ones look like lamps
- Random colours is a quick way to begin. Then change the one you dislike

## It changes with the shape of the box

The positions are percentages, and the spread is measured to the farthest corner. In a wide banner the spots lie far apart; on a phone they come together. Look at the result in a narrow window before you publish.

## Stripes in dark gradients

A screen has only 256 steps for each colour channel. A long, dark blend may need more, and you see faint bands. Grain breaks them up. It adds a small repeated noise tile to the code, which costs the browser a little work.

## Plain backgrounds too

Remove all the spots, or press Linear only or Grain on one colour, and the same page makes a simple gradient or a grainy surface in every wallpaper size.

## Text on top

One design holds light and dark areas. Check your heading at the lightest place it covers and not at the average. If in doubt, put a half transparent dark layer between them.`,
	features: [
		"Up to eight colour spots, moved by dragging or with number fields",
		"Base of one colour or a linear gradient of two",
		"Grain against visible bands",
		"CSS that needs no image file",
		"PNG and SVG in sizes for desktop, 4K, phone, square post and link preview",
		"Random colours for a quick start",
	],
	howToUse: {
		name: "How to make a mesh gradient",
		steps: [
			{ name: "Begin with colours", text: "Press Night, Peach, Aurora or Pale sky, or Random colours until you like one." },
			{ name: "Move the spots", text: "Drag the numbered handles in the preview, or set From left, From top and Spread." },
			{ name: "Set the ground", text: "Choose One colour or a linear gradient under the spots, and add Grain if you see bands." },
			{ name: "Copy or download", text: "Copy the CSS for a website. For a wallpaper choose the Image size and press Download PNG." },
		],
	},
	faqs: [
		{ question: "Can I use it as a phone wallpaper?", answer: "Yes. Choose Phone, 1080 × 2400, press Download PNG and set the picture in your phone's settings." },
		{ question: "How do I animate a mesh gradient?", answer: "Not by changing the gradient itself, which is painted again in each frame. Put each spot on its own element and move it with transform." },
		{ question: "Why does my PNG look slightly different from Figma?", answer: "Drawing programs blend a real mesh or blur big shapes. This is a stack of round gradients, so the result is close in mood but not equal." },
		{ question: "Should I use the SVG or the PNG?", answer: "The SVG is tiny and can be enlarged without loss, but some apps do not accept it. The PNG opens everywhere." },
		{ question: "Does the background slow down my page?", answer: "Hardly, as long as it stands still. It is painted once and needs no download." },
	],
	seoDescription: "Drag up to eight colour spots to make a mesh gradient. Copy it as short CSS or save a PNG or SVG wallpaper for desktop, 4K or phone, up to 4096 px.",
};
