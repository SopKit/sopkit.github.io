import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `The image compressor makes JPG, PNG, WebP, HEIC and AVIF files smaller, one at a time or a whole folder together. You either set a quality or name a limit in KB, and each picture keeps its format unless you pick another one.

## What you can expect

We ran a mixed set of eight files with the settings the page opens with:

- Drawn portrait from a phone, JPG, 3000 × 4000 pixels: 2.40 MB became 878 KB.
- iPhone photo of a flower, HEIC: 814 KB became a JPG of 765 KB.
- Screenshot, PNG: 173 KB became 85.3 KB.
- Transparent logo, PNG: 28.2 KB became 13.0 KB without a single changed pixel.
- A 3.3 KB thumbnail: left alone, because saving it again would have made it bigger.
- A damaged JPG: reported by name, while the other files were finished.

Seven usable pictures went from 3.40 MB to 1.71 MB. The savings depend on how a file was saved before. A photo from an editor often holds spare bytes, one from a messenger almost none.

## Quality or a KB limit

"By quality" is for websites, email and storage. Quality 80 is a good start for photos; below 60 you begin to see blocks around edges.

"Under a KB limit" is for upload forms. The page first lowers the quality and then, if you allow it, the number of pixels. With 50 KB as the limit, the portrait above ended at 1461 × 1948 pixels. The row always says when pixels were removed. Switch off "Allow fewer pixels" and the size stays, but then a tight limit may be out of reach, and you get no file instead of a wrong one.

One KB is counted as 1,000 bytes, so the result passes on sites that count 1,024 as well.

## PNG needs a different approach

A quality slider does nothing for PNG. What helps is fewer colors, since screenshots and logos often use only a few hundred. The page keeps up to 256 by default. If a picture has no more than that, nothing is lost at all. For a PNG photo choose WebP under "Save as": a cut-out portrait with transparency went from 1.46 MB to 22.8 KB that way, compared with 226 KB as a PNG of 256 colors.

## Before you send the result

- Look at "Center at 100%" in the Compare panel. Faces, hair and small text show damage first.
- JPG cannot be transparent, so clear areas turn white.
- Date, camera model and GPS position are not carried over. Keep the original if you need them.
- An animated picture loses its movement.
- Safari cannot create WebP files. The page then asks you to choose JPG or PNG.`,
	features: [
		"Handles many files or a folder, then packs the results into one ZIP",
		"Never hands you a bigger file in the same format; the original is kept instead",
		"PNG files stay PNG and shrink through fewer colors or tighter packing",
		"KB limit with a choice between losing pixels and keeping the size",
		"Original and result next to each other, whole or at 100%",
		"Opens iPhone HEIC photos, also in browsers that cannot show them",
		"Copy result puts the picture on the clipboard",
	],
	howToUse: {
		name: "How to compress images",
		steps: [
			{ name: "Choose pictures to compress", text: "Drop files on the box, paste one, or use Choose a folder." },
			{ name: "Pick By quality or Under a KB limit", text: "Move the slider, or type the largest size your form accepts." },
			{ name: "Check Save as", text: "Same format is the default. WebP is smallest for websites, JPG is accepted nearly everywhere." },
			{ name: "Compare", text: "Press Compare on a row and switch to Center at 100% to look for damage." },
			{ name: "Download", text: "Save single files, or press Download all for a ZIP." },
		],
	},
	faqs: [
		{ question: "Does compressing reduce the dimensions?", answer: "Not with By quality. With a KB limit it can, and the row then shows the old and the new pixel size." },
		{ question: "Can I compress a picture without any loss?", answer: "PNG, yes: set Colors in PNG files to Keep all. JPG and WebP always lose a little when they are saved again." },
		{ question: "Which quality should I use for a website?", answer: "75 to 80 as WebP is fine for most photos. Resize the picture to the width it is shown at first, because that saves more than any quality setting." },
		{ question: "Why did my file not get smaller?", answer: "It was already packed harder than your setting. Lower the quality, choose WebP, or set a KB limit." },
		{ question: "Is there a limit on size or number of files?", answer: "The page has none. Your device does the work one picture at a time, so memory is what counts with very large photos." },
		{ question: "What if my form wants a minimum size as well?", answer: "Use the page for your KB limit, such as Compress Image to 100KB. It has a Minimum field." },
	],
	seoDescription: "Compress JPG, PNG, WebP and HEIC pictures by quality or under a KB limit, singly or as a folder. PNG stays PNG, and no file comes back larger than before.",
};
