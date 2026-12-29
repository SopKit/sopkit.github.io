import type { ManualToolContent } from "../../tool-manual-content";

// Checked by saving a 900 x 1200 px photo as PNG and comparing every pixel with the source.
export const content: ManualToolContent = {
	whatItIs: `Flip an image to get its mirror version. Open a picture and it is already mirrored left to right, which is what most people come for; press Download photo and you are done. Switch to top to bottom if you need the reflection in a lake instead of the one in a mirror.

## Left to right or top to bottom

Flip left-right swaps the two sides. A person looking left now looks right, and writing reads backwards. Flip top-bottom turns the picture on its head and mirrors it at the same time. Using both is the same as rotating by 180 degrees, and then text is readable again once you turn the page around.

## When a mirrored picture is what you need

- Selfies. The front camera shows you a mirror while you pose, and some phones save the picture the other way around. If your parting is on the unfamiliar side or a T-shirt slogan is backwards, one flip fixes it.
- Iron-on transfers. The design is pressed face down, so it has to be printed in reverse. Check the instructions of your paper, because the kind for dark fabric is often printed normally.
- Layouts. A portrait facing out of the page can be made to face the text.
- Stamps, engraving and window stickers seen from behind.

Look for things that give a flip away: writing, clocks, wedding rings, buttons on a shirt, cars with the steering wheel on the wrong side.

## What changes in the file

Only the order of the pixels. A 900 × 1200 photo stays 900 × 1200, and saved as PNG each pixel has the same color it had before, in its mirrored place. A JPG is compressed once more on saving. Flip it a second time and you have the picture you started with, apart from that small loss.

Photos from phones are turned upright before they are flipped. Without that step, a sideways stored photo would be mirrored along the wrong axis, a mistake simple flip scripts make.`,
	features: [
		"Mirrors the picture as soon as it opens",
		"Horizontal and vertical flips that can be combined",
		"Pixel for pixel copy when saved as PNG",
		"Quarter turns and a straighten slider for photos that are also tilted",
		"Output in the original format, or as JPEG, PNG or WebP",
	],
	howToUse: {
		name: "How to flip an image",
		steps: [
			{ name: "Choose the picture", text: "Drop it or paste it. The preview shows it mirrored left to right." },
			{ name: "Change the direction if needed", text: "Flip left-right switches the mirror off and on again. Flip top-bottom adds the vertical one." },
			{ name: "Save it", text: "Press Download photo. The new file gets the ending -flipped in its name." },
		],
	},
	faqs: [
		{ question: "How do I mirror a selfie?", answer: "Open it here and download it. The first preview is already the mirrored version." },
		{ question: "Is flipping the same as rotating?", answer: "No. Rotating keeps text readable once you tilt your head, while flipping reverses it." },
		{ question: "How do I make backwards text normal again?", answer: "Flip the picture left to right. If the text is also upside down, use both flips." },
		{ question: "Can I flip only part of a photo?", answer: "No, the whole picture is mirrored. Crop the part first, flip it, and put it back as a layer in the Image Layer Editor." },
		{ question: "Will a transparent logo stay transparent?", answer: "Yes, as long as you save it as PNG or WebP. JPEG has no transparency and gets a white background." },
	],
	seoDescription: "Mirror an image left to right or top to bottom. Pictures open already flipped, keep their size and format, and PNG output is pixel exact.",
};
