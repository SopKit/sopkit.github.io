import type { ManualToolContent } from "../../tool-manual-content";

// Checked with real iPhone 13 Pro Max, older iPhone and Nokia files. Colors were
// compared with a color-managed reference and the copied EXIF was read back.
// iPhone settings: support.apple.com/en-us/116944
export const content: ManualToolContent = {
	whatItIs: `Turn HEIC photos into JPG by dropping them on the box above. The pictures are converted as soon as you add them, and nothing is sent to a server. JPG is the default, with PNG, WebP and BMP in the same list.

HEIC is what an iPhone 7 or newer writes when the camera is set to High Efficiency. The photo takes less space than a JPG, but many Windows programs, upload forms and printing services will not take it.

## The JPG can be bigger than the HEIC

That surprises people, so here is a measured case. A 12-megapixel photo from an iPhone 13 Pro Max, 3024 × 4032 pixels and 2.08 MB as HEIC, came out like this:

- JPG at quality 90, the starting value: 2.77 MB
- JPG at quality 75: 1.64 MB
- PNG: 20.30 MB

HEIC packs the same picture more tightly than JPG does. If a form has a size limit, lower the slider to about 75 before you make the picture smaller. PNG is a poor choice for photos.

## Color, rotation and brightness

iPhones record colors in Display P3, a wider range than the sRGB that most screens and websites expect. Converters that ignore this give slightly dull reds and greens. Here the colors are translated to sRGB. Photos taken sideways come out upright.

One thing is lost. The extra brightness an iPhone shows for HDR photos is stored in a separate layer that a plain JPG does not have, so highlights look normal, not glowing.

## Date and location are off by default

The new file holds no camera data unless you ask for it. Turn on "Keep date, camera and place" when you want your photo library to sort the pictures by the day they were taken. Think before you share such a file: the block includes GPS coordinates if the phone saved them.

## When it is slow, or refuses

The first photo takes a few seconds, because the browser has to load a HEIC decoder. Moving the slider afterwards is quicker. A file that was cut off during a transfer is refused as incomplete. A photo above 120 megapixels is refused too, and a phone may run out of memory well before that.

## Stop getting HEIC in the first place

On the iPhone open Settings, then Camera, then Formats, and choose Most Compatible. New photos are then saved as JPG. The ones you already have stay as they are.`,
	features: [
		"Opens HEIC and HEIF photos in browsers that cannot display them",
		"Saves as JPG, PNG, WebP or BMP",
		"Translates Display P3 colors to sRGB so they do not look dull",
		"Can copy the date, camera and GPS data into the JPG, only if you switch it on",
		"Handles a batch and carries on when one photo is damaged",
		"Shows the size of each photo before and after",
	],
	howToUse: {
		name: "How to convert HEIC to JPG",
		steps: [
			{ name: "Add the photos", text: "Drop them on Choose HEIC photos, or tap the box on a phone and pick them." },
			{ name: "Set the quality", text: "90 is a safe start. The sizes in the list update when you move the slider." },
			{ name: "Decide about camera data", text: "Switch on Keep date, camera and place if you need the capture date in the new file." },
			{ name: "Save", text: "Press Download beside a photo, or Download all as ZIP for the whole batch." },
		],
	},
	faqs: [
		{ question: "Can I just rename .heic to .jpg?", answer: "No. The name changes but the data inside does not, so programs that cannot read HEIC still fail. The file has to be decoded and saved again." },
		{ question: "Does the JPG look worse than the HEIC?", answer: "At quality 90 you will not see a difference in normal viewing. JPG is saved with some loss, so keep the HEIC if you plan to edit the photo later." },
		{ question: "What happens to Live Photos?", answer: "You get the still picture. The moving part is a separate video file that is not inside the HEIC." },
		{ question: "Why did my iPhone photo arrive as JPG already?", answer: "iPhones often convert while importing to a computer. To get the original HEIC, open Settings, Apps, Photos and choose Keep Originals under the transfer setting." },
		{ question: "Does it open HEIF photos from other phones?", answer: "Yes. A 16-megapixel HEIF from a Nokia phone was part of the test. It went from 2.88 MB to a 2.58 MB JPG at quality 75." },
		{ question: "Can I put several photos in one PDF instead?", answer: "Not on this page. The HEIC to PDF tool on this site does that, one photo per page." },
	],
	seoDescription: "Convert iPhone HEIC photos to JPG, PNG or WebP in your browser. Colors stay true, photos come out upright, and GPS data is left out unless you keep it.",
};
