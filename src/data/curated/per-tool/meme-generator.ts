import type { ManualToolContent } from "../../tool-manual-content";

// Written from MemeGenerator.tsx and meme-text.ts. Tested with 1600 x 900 and 600 x 1000 pictures.
export const content: ManualToolContent = {
	whatItIs: `Put a caption on your own picture, either in the classic way, with white letters and a black outline at the top and bottom, or in a white bar above the photo. The picture keeps its shape, long lines wrap, and there is no watermark.

You can also start without a photo. The plain colour backgrounds give you a quick text card.

## On picture or white bar

On picture is the old image-macro style. It works when the top and bottom of the photo are calm: sky, floor, a wall. The outline keeps the words readable over anything else.

White bar is the style that spread through social feeds, with black text on white above an untouched photo. Take it when the caption is a full sentence or when letters would cover a face. The bar grows with the text. A 1600 by 900 photo with a longer caption came out at 1600 by 1368 in our test.

## Writing a caption people finish

The first line sets up, the second line lands. Compare these two:

- "When you have been working on a report for the entire day and then the computer decides to restart for updates"
- "Six hours on the report" and, below, "Windows: restarting for updates"

Both say the same thing. The second can be read in the two seconds a scrolling thumb allows. If the letters start to shrink to fit, treat that as a hint to cut words.

## Size and shape

Pictures up to 2,400 pixels on the long side keep their original size, and larger ones are scaled down to that. Phones show feeds upright, so a square or tall picture fills more of the screen than a wide one. Crop before you caption, because cropping afterwards can cut the text.

JPG is the right download for photos: it is smaller, and every chat app takes it. PNG suits drawings, screenshots and plain colours, where JPG leaves smudges around letters.

## The font

The well-known typeface is Impact. Windows and macOS include it, so memes made there have the familiar look. Phones and most Linux systems do not have it, and there the tool uses the heaviest font the device has. The result is saved as a picture, so everybody else sees exactly what you see.

## Whose picture is it?

A photo from the internet belongs to whoever took it. Jokes among friends rarely cause trouble, but a company account using a stranger's photo or a film still in an advert can get a bill. Use your own pictures, or ones with a licence, for anything commercial, and ask before you make a private person the joke.`,
	features: [
		"Classic outlined text, or a caption bar above the photo",
		"Keeps the shape of your picture and up to 2,400 pixels of its size",
		"Long captions wrap and shrink so that they stay inside the picture",
		"Your own photo, or a plain colour background",
		"Capital letters on or off, and a choice of text colour",
		"JPG or PNG without a watermark",
	],
	howToUse: { name: "Make a meme", steps: [
		{ name: "Add your picture", text: "Drop in a photo or paste it, or choose one of the plain colours." },
		{ name: "Pick the style", text: "On picture for letters over the photo, White bar for a caption above it." },
		{ name: "Write the text", text: "Fill in Top text and Bottom text. Either can stay empty." },
		{ name: "Adjust", text: "Change Largest text size, Capital letters or Text colour until it reads well when small." },
		{ name: "Save it", text: "Press Download JPG for a photo or Download PNG for a drawing or screenshot." },
	] },
	faqs: [
		{ question: "Are there ready-made meme templates?", answer: "No. The famous ones are film stills and other people's photos, so bring your own picture or use a plain background." },
		{ question: "Will there be a logo on my meme?", answer: "No. The file holds only your picture and your words." },
		{ question: "Can I move the text anywhere I like?", answer: "The two captions stay at the top and the bottom. For free placement, use an image editor with text layers." },
		{ question: "Can I caption a GIF?", answer: "Only a still picture is saved, so a GIF loses its movement." },
		{ question: "Does it work with Hindi or Arabic text?", answer: "Yes, any script your device can show is drawn, though in a normal bold font, since Impact covers mainly Latin, Greek and Cyrillic letters." },
	],
	seoDescription: "Caption your own photo with classic outlined text or a white bar on top. Keeps the picture's shape and size, wraps long lines, adds no watermark.",
};
