import type { ManualToolContent } from "../../tool-manual-content";

// The DPI was read back from the converted files with the Linux `file` command,
// Pillow and sharp, and the decoded pixels were compared with the originals.
export const content: ManualToolContent = {
	whatItIs: `This DPI converter changes the DPI of a JPG or PNG to 300, or to any whole number from 1 to 1200. It offers two different jobs under two tabs: rewrite only the DPI number and leave every pixel alone, or make a new picture with the right number of pixels for a print size.

People ask for "300 DPI" and mean one or the other, and choosing the wrong one wastes time.

## Change only the DPI

DPI is a label inside the file. It tells a program how large to print the pixels that are there. Changing it is like changing the scale printed on a map: the drawing stays the same.

Here is a 1200 × 900 pixel JPG marked 72 DPI, run through the first tab with New DPI set to 300:

- Before: 72 DPI, prints 42.33 × 31.75 cm
- After: 300 DPI, prints 10.16 × 7.62 cm, which is 4 × 3 inches
- Pixels before and after: 1200 × 900, and not one of them differs

The picture is not compressed again, so there is no quality loss and the file size hardly moves. Use this tab when a printer, journal or form rejects a file because it "is 72 DPI" although it has plenty of pixels.

## Resize to a print size

If someone needs a 4 × 6 inch print at 300 DPI, the picture must be 1200 × 1800 pixels. Relabeling a 600 × 900 photo will not get it there. The second tab takes the paper size, makes that many pixels, crops to fit and stores the DPI as well.

Pixels needed at 300 DPI:

- 4 × 6 inch: 1200 × 1800
- 5 × 7 inch: 1500 × 2100
- 8 × 10 inch: 2400 × 3000
- A4: 2480 × 3508

If your photo has fewer pixels than that, the tool enlarges it and tells you how many DPI of real detail it holds. Enlarging fills in pixels by averaging the ones around them. It does not sharpen anything.

## Will 300 DPI make my photo better?

No. Changing 72 to 300 with the same pixels gives the same picture, printed smaller. Whether a print looks sharp depends on the pixel count and the size of the paper. A 3000 × 2000 photo marked 72 DPI is a better source for a 25 cm print than a 600 × 400 photo marked 300.

## Where the number is kept

A JPG can hold a resolution in up to three places: the JFIF header, the EXIF data and a block written by Photoshop. When they disagree, two programs can show two different DPIs for one file. This tool updates each one that exists, and adds a JFIF header to a file that has none of them.

A PNG holds it in a chunk called pHYs, in pixels per meter. 300 DPI is 11,811 pixels per meter, which converts back to 299.9994, so a program that shows decimals may print 299.99 or 299.999 for a PNG. That is the format's rounding and not an error.

## Limits

- WebP, HEIC and other formats are saved as PNG, because the tool writes DPI only into JPG and PNG. Expect a larger file.
- JPGs that store raw RGB color are refused with a message, since adding the header would spoil their colors. They are rare.
- One list holds up to 50 files.`,
	features: [
		"Changes the DPI of a JPG or PNG without touching a single pixel or compressing it again",
		"Shows the DPI found in your file and the print size before and after, in cm and inches",
		"Second tab resizes to a print size in inches, cm or mm and stores the DPI in the new file",
		"Updates the JFIF, EXIF and Photoshop resolution fields together, so programs agree on the answer",
		"Any whole number from 1 to 1200, with buttons for 72 to 600",
		"Up to 50 files at once, saved one by one or as a ZIP",
	],
	howToUse: {
		name: "How to convert an image to 300 DPI",
		steps: [
			{ name: "Choose the job", text: "Stay on Change only the DPI to keep the pixels. Switch to Resize to a print size if you were given a size in inches or cm." },
			{ name: "Add the images", text: "Drop them on Choose images. Each one appears in the Files list with its current DPI beside Before." },
			{ name: "Set New DPI", text: "It starts at 300. Press one of the number buttons or type your own, and read the After line to see how large each picture prints." },
			{ name: "Download", text: "Press Download beside a file, or Download all as ZIP when the list has more than one." },
		],
	},
	faqs: [
		{ question: "How do I check the DPI of an image?", answer: "Drop it on the first tab and read the Before line. If the file has no DPI inside, it says so, and programs then assume 72 or 96." },
		{ question: "Does converting 72 DPI to 300 DPI reduce quality?", answer: "Not on the first tab, because the pixels are copied unchanged. The second tab makes new pixels, so a photo that has to be enlarged will look softer." },
		{ question: "How many pixels is 300 DPI?", answer: "It depends on the paper. Multiply the inches by 300: an 8 × 10 inch print needs 2400 × 3000 pixels." },
		{ question: "What is the difference between DPI and PPI?", answer: "PPI counts the pixels of a picture per inch, and DPI counts the ink dots a printer places. In image files both words are used for the same number." },
		{ question: "Why does my picture look the same after conversion?", answer: "Screens and browsers draw pixels and ignore the DPI label. The difference shows in the print size, or in the dimensions a layout program gives the picture." },
		{ question: "Can I convert a HEIC photo from an iPhone?", answer: "Yes. It is decoded and saved as a PNG with your DPI. If you need a JPG, use the second tab, which can save either format." },
	],
	seoDescription: "Change an image to 300 DPI two ways: rewrite only the DPI in a JPG or PNG with no pixel changed, or resize it to a print size in inches or cm.",
};
