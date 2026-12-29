import type { ManualToolContent } from "../../tool-manual-content";

// Checked with a lossy photo, a lossless drawing, a lossy drawing with transparency and an
// animated file; the PNG pixels were compared with what the Pillow library decodes.
export const content: ManualToolContent = {
	whatItIs: `Convert WebP to PNG here when a program or a website refuses the .webp file you have. Every pixel and all transparency is carried over, and the only real cost is a bigger file.

How much bigger depends on what is in the picture. Three files from the test:

- A lossless WebP drawing with transparency, 800 × 600: 762 bytes became 13.4 KB
- The same drawing as a lossy WebP: 3.5 KB became 28.1 KB
- A photo of 2016 × 2688 pixels: 702.7 KB became 9.59 MB

So logos, icons, stickers and screenshots are good candidates. For a photo, set "Save as" to JPG on this page, or the file will be many times larger with nothing gained.

## PNG does not undo WebP compression

Most WebP files on the web are lossy. Some detail was thrown away when they were made, and a PNG stores what is left, faults included. That is also why the second drawing above is twice the size of the first: the faint noise around its edges has to be stored as well.

What you do get is a file that stops losing quality. You can edit a PNG and save it ten times, and it stays the same.

## Transparent pictures

See-through areas stay see-through, including soft shadows and half-transparent edges. If the background looks black or white after you open the PNG, the viewer is painting it. Try the file on a colored page before you convert it again.

## Animated stickers give one picture

WebP can hold an animation, and chat stickers often do. PNG holds a single picture, so you get the first frame and a note that says so. This page cannot pull out the other frames.

## Is the file a WebP at all?

Sometimes a site names a file .webp but sends a PNG or JPG, or a download was saved as .png while it holds WebP data. The type is read from the first bytes and not from the name. Both cases convert, and the row shows what the file really was.`,
	features: [
		"Copies the pixels of a WebP into PNG without any further loss",
		"Keeps full and partial transparency",
		"Tells you when a file is animated and only its first frame was used",
		"Recognizes files whose ending does not match their content",
		"Can make the picture smaller at the same time",
		"Converts many files in one go and packs them in a ZIP",
	],
	howToUse: {
		name: "How to convert WebP to PNG",
		steps: [
			{ name: "Add WebP files", text: "Drop them on Choose WebP files, or click the box and pick them." },
			{ name: "Look at the sizes", text: "Each row shows the old and the new file size. If a photo has grown too much, switch Save as to JPG." },
			{ name: "Download", text: "Save one picture with the button in its row, or take all of them as a ZIP." },
		],
	},
	faqs: [
		{ question: "Why do I get WebP files when I save pictures from the web?", answer: "Many sites send WebP because it loads faster. Your browser saves what it received, so the file on your disk has that format too." },
		{ question: "Can I rename .webp to .png?", answer: "Some programs look inside the file and open it anyway, others report an error. Converting gives you a real PNG that opens everywhere." },
		{ question: "Will the picture look better as PNG?", answer: "No, it looks exactly the same. PNG prevents further loss but cannot bring back detail that is gone." },
		{ question: "Which programs cannot open WebP?", answer: "Mostly older versions of image editors, office programs and some upload forms. Current versions of Chrome, Edge, Firefox and Safari all show it." },
		{ question: "Are the PNGs compressed as far as possible?", answer: "No, the browser writes them with its standard settings. A lossless PNG optimizer can often take off some more without changing a pixel." },
		{ question: "Is there a limit on size?", answer: "Files up to 256 MB and pictures up to 120 megapixels are accepted. WebP itself stops at 16,383 pixels per side, so you will rarely reach that." },
	],
	seoDescription: "Convert WebP to PNG with transparency kept and no further quality loss. Expect larger files, about 14 times for a test photo. Add one file or many.",
};
