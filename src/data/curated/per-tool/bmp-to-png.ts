import type { ManualToolContent } from "../../tool-manual-content";

// Checked with 1, 8, 24 and 32-bit bitmaps and one with RLE compression; every PNG
// had the same pixels as the Pillow library reads from the BMP.
export const content: ManualToolContent = {
	whatItIs: `Convert BMP to PNG and the picture stays identical, pixel for pixel, while the file normally shrinks. Both formats are lossless, so you can delete the bitmap afterwards without regret.

BMP is what older Windows programs, scanners, microscopes and test equipment write. It stores each pixel plainly, one after the other, which makes the files huge and hard to send.

## How much you save

The more flat areas a picture has, the better PNG does:

- A graph or window with large even areas, 301 × 200: 176.6 KB became 2.0 KB
- A photo, 2016 × 2688: 15.50 MB became 10.69 MB, only 31% less
- A black and white bitmap with 1 bit per pixel, 301 × 200: 7.9 KB became 31.6 KB

The last line is the exception. Such a bitmap already uses a single bit for each pixel, and the browser writes PNG with full color, so the file grows. If you have thousands of fax or label images like that, use a desktop tool that can write 1-bit PNG.

Photos are the other case to think about. Even as PNG they stay large. If you do not need every pixel to be exact, choose JPG in the "Save as" list and the same photo takes about a tenth of the space.

## Which bitmaps open

Black and white, 256 colors, 24-bit and 32-bit files were all tested, along with the run-length compression that some old programs use. Files ending in .dib are bitmaps too and work the same way.

The name does not matter much. A JPG that someone renamed to .bmp is recognized by its first bytes and converted, with a note about what it really is.

## Resolution for printing

A BMP can state how many pixels go into an inch, and that number is not copied. The picture has the same number of pixels, but a layout program may place it at another size. Set the size in the layout program, or write the number back with the image DPI converter on this site.

## Going the other way

Some machines, such as label printers and older displays, accept only BMP. Pick BMP under "Save as" on the general image converter to get a real 24-bit bitmap.`,
	features: [
		"Lossless in both directions: no pixel changes",
		"Opens 1-bit, 8-bit, 24-bit, 32-bit and RLE-compressed bitmaps",
		"Accepts .bmp and .dib",
		"Shows the saving for every file and in total",
		"Offers JPG and WebP for photos that need to be much smaller",
		"Converts a folder full of bitmaps in one run",
	],
	howToUse: {
		name: "How to convert BMP to PNG",
		steps: [
			{ name: "Add the bitmaps", text: "Choose BMP files takes one bitmap or a whole folder of them, each up to 256 MB." },
			{ name: "Read the result", text: "The row shows the pixel size, the new file size and how much smaller it is." },
			{ name: "Save", text: "Press Download, or fetch all pictures as png-pictures.zip." },
		],
	},
	faqs: [
		{ question: "Does PNG reduce the quality of a BMP?", answer: "No. PNG packs the data without leaving anything out, much like a ZIP file." },
		{ question: "Why are BMP files so big?", answer: "They store three or four bytes for every pixel with no compression. A 12-megapixel picture takes about 36 MB." },
		{ question: "My PNG is larger than the BMP. What happened?", answer: "The bitmap had only two or a few colors and was stored with 1 or 4 bits per pixel. The browser always writes PNG in full color." },
		{ question: "Can Paint do this as well?", answer: "Yes, open the file in Paint and choose Save as, PNG. This page is quicker when you have many files or no Windows computer." },
		{ question: "Is transparency kept?", answer: "In 32-bit bitmaps that carry it, yes. Most bitmaps have none." },
	],
	seoDescription: "Convert BMP to PNG without changing a pixel. Flat graphics can shrink by 99%, photos by about a third. Opens 1, 8, 24 and 32-bit and RLE bitmaps.",
};
