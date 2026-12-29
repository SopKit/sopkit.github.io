import type { ManualToolContent } from "../../tool-manual-content";

// Written from BackgroundRemoverTool.tsx, color-key.ts and person-matte.ts. Example figures come from runs in the browser.
export const content: ManualToolContent = {
	whatItIs: `Cut a product, logo or person out of a picture and save it as a transparent PNG. There are two methods here, because no single one suits every photo: Plain colour takes out one even backdrop, and Person uses a small AI model that knows what people look like. Both run on your own device.

## Which method to choose

- Plain colour is for things photographed or drawn on one flat colour: a mug on white card, a logo on blue, a chart on grey. It is exact, so thin lines and lettering survive.
- Person is for a portrait or a full-length photo with a room, street or garden behind. It ignores the colours of the scene and looks for a human shape.

A dog, a chair or a car in front of a busy street fits neither. That job needs a much larger model than a web page can reasonably load.

## How the plain colour is found

The page reads the outer edge of your picture and takes the middle value as the backdrop. Anything close to it is cleared, starting at the border and spreading inwards until it meets something different. White areas inside the object are left alone because they never touch the border.

In a test with a red tea tin on white card, 900 by 700 pixels, the card and its soft shadow went and the white label with the word TEA stayed. The page reported 79% of the picture as transparent. Turning on Clear the same colour inside the shape too would have emptied the label as well, which is what you want for the holes in a key ring and not for a label.

If the wrong colour was read, click the backdrop in the Original picture. Colour range sets how far a shade may differ, so raise it for shadows and creases. Pixels along the outline are worked out as part object, part backdrop, and the backdrop's share is taken out of their colour. That avoids the pale rim you often see when a cutout lands on a dark page.

## What the person model is

It is Google's MediaPipe selfie segmenter, which works on a 256 by 256 pixel copy of the photo. Your first photo loads about 3.6 MB from sopkit.space: 3.3 MB of program, 0.2 MB of model and a small loader. The picture itself is not sent to any server. The rough outline it returns is then moved onto the nearest edges in the full-size photo.

Expect a clean head and shoulders, and a softer result elsewhere. In our test portraits the hair and face came out well, while a large backpack behind the shoulders turned half transparent and the hem of a jacket at the bottom of the frame faded. Loose strands of hair are approximate. Things a person holds may or may not be kept.

## Saving

Transparent gives a PNG at the size of your photo. White or another colour gives a JPG, handy for a form that wants a plain backdrop, though the rules for passport photos are often stricter than a swapped background can satisfy. With several pictures added, one set of settings applies to all of them and the ZIP holds the lot. Pictures above 24 megapixels are reduced to that size.`,
	features: [
		"Plain colour method that reads the backdrop from the edge of the picture",
		"Person method with an AI model of about 3.6 MB, loaded from this site and run on your device",
		"Click the original to choose a different background colour",
		"Keeps or clears matching colour inside the object, with a switch",
		"Outline pixels are cleaned so no pale rim is left on dark pages",
		"Transparent PNG, or a JPG on white or any other colour",
		"Several pictures at once, saved together as a ZIP",
	],
	howToUse: {
		name: "Remove a background from a picture",
		steps: [
			{ name: "Add your pictures", text: "Drop in one or more JPG, PNG, WebP or HEIC files." },
			{ name: "Choose the method", text: "Plain colour suits an even backdrop. Person suits a photo of people in any place." },
			{ name: "Adjust the cut", text: "With Plain colour, move Colour range until shadows go and the object stays, or click the backdrop in Original." },
			{ name: "Pick the new background", text: "Leave Transparent, or choose White or A colour." },
			{ name: "Save", text: "Press Download, or Download all for a ZIP of every picture." },
		],
	},
	faqs: [
		{ question: "Is this an AI background remover?", answer: "The Person method is: it runs Google's MediaPipe selfie segmentation model in your browser. The Plain colour method is a colour match with no AI in it." },
		{ question: "Are my photos uploaded?", answer: "No. The Person method downloads a model to your device, and the photo is processed there. You can switch off the network after the model has loaded and it still works." },
		{ question: "Can it cut out a product from a messy background?", answer: "Not reliably. The model only knows people, and the colour method needs an even backdrop. Photograph the product on a sheet of plain card and use Plain colour." },
		{ question: "Why did part of my object disappear?", answer: "Its colour is too close to the backdrop and it touches the outside. Lower Colour range, or photograph a white object on a darker card." },
		{ question: "Why does the download look white in my viewer?", answer: "Some viewers paint transparent areas white. Place the PNG on a coloured slide or page to check it." },
		{ question: "Does the picture lose quality?", answer: "The object keeps its original pixels and the PNG is lossless. Only the outline pixels are recalculated, and pictures above 24 megapixels are scaled down." },
	],
	seoDescription: "Remove a plain backdrop or cut out a person, and save a transparent PNG. The AI model for people is a 3.6 MB download and runs on your device.",
};
