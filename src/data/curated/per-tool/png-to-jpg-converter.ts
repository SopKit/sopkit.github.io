import type { ManualToolContent } from "../../tool-manual-content";

// Checked with a photo, a screenshot, a drawing with transparency and a 16-bit file.
// The fill color was read back from the saved JPGs.
export const content: ManualToolContent = {
	whatItIs: `Convert PNG to JPG to make a photo or a scan small enough to send. In the test a 7.46 MB PNG photo became a 1.40 MB JPG at quality 90, which is 81% smaller, with no difference you would notice on a screen.

JPG cannot store transparency, so any see-through area needs a color. You pick it here. It starts as white.

## Not every PNG gets smaller

JPG was made for photos, where colors change gradually. It is bad at flat areas and hard edges, which is exactly what PNG is good at.

- Photo, 2016 × 2688: 7.46 MB as PNG, 1.40 MB as JPG at 90, 847.7 KB at 75
- Screenshot of a web page, 1280 × 900: 139.5 KB as PNG, 118.5 KB at 90, 82.7 KB at 75
- Flat drawing in a few colors, 800 × 600: 4.1 KB as PNG, 13.1 KB as JPG

The drawing got three times larger and picked up faint smudges along its lines. The screenshot saved little and its small text lost some sharpness. Keep pictures like these as PNG unless the place you are sending them insists on JPG.

## The color behind a logo

A logo with a transparent background sits on whatever you choose under "Color behind transparent areas". If it goes on a dark slide, choose that dark color now. White is hard to remove later, because the soft edges of the logo have been mixed with it.

When a file has transparent parts, its row says that they were filled. No such note means that nothing was see-through and the color was not used.

## What else changes

A PNG with 16 bits per color is reduced to 8, since that is all an ordinary JPG has. Text blocks and other extra data inside the PNG are not copied.

Saving as JPG again and again wears a picture down a little each time. Keep the PNG as your master copy and make a new JPG from it when you need another size or quality.

## Aiming for a size limit

Watch the number in the row while you move the slider. Between 90 and 75 the file shrinks a lot and the picture hardly changes. Below 50, blocks appear in skies and around text. If that is still too large, choose 75% or 50% under Size, because fewer pixels look better than a badly squeezed picture.`,
	features: [
		"Quality slider from 10 to 100 with the resulting file size shown",
		"Fills transparent areas with white or any color you pick",
		"Tells you which files had transparency",
		"Reduces the picture to 75%, 50%, 25% or an exact width or height",
		"Several PNGs at once, each saved under its own name",
		"Shows it plainly when the JPG is larger than the PNG",
	],
	howToUse: {
		name: "How to convert PNG to JPG",
		steps: [
			{ name: "Add PNG files", text: "Click Choose PNG files or drop your pictures on it. The JPGs appear in the list below." },
			{ name: "Set the background", text: "If the picture is transparent, click the box under Color behind transparent areas and pick a color." },
			{ name: "Move the Quality slider", text: "Stay between 75 and 90 for photos and compare the sizes in the list." },
			{ name: "Download", text: "Save each JPG by itself, or all of them in one ZIP." },
		],
	},
	faqs: [
		{ question: "Can I keep the transparent background in a JPG?", answer: "No, the format has no way to store it. Use PNG or WebP if you need transparency." },
		{ question: "What is the best quality setting?", answer: "90 for pictures you want to keep or print, 75 to 80 for email and web pages. 100 makes the file much larger for no visible gain." },
		{ question: "Why did my JPG get larger than the PNG?", answer: "The picture has flat colors, such as a chart, logo or drawing. PNG stores those better than JPG can." },
		{ question: "Is JPG the same as JPEG?", answer: "Yes. The three-letter ending comes from old Windows versions that allowed only three letters. If a form asks for .jpeg, renaming the file is fine." },
		{ question: "Why does the text in my screenshot look fuzzy?", answer: "JPG blurs sharp edges between colors. Raise the quality to 95 or keep the screenshot as PNG." },
	],
	seoDescription: "Convert PNG to JPG with a quality slider and your own color behind transparent areas. A 7.46 MB test photo became 1.40 MB; flat drawings can grow instead.",
};
