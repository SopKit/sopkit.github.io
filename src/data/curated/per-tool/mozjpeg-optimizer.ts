import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `MozJPEG is Mozilla's JPEG encoder, and this page runs it on your pictures inside the browser. It writes ordinary JPG files that open everywhere, but spends more computing time on each one to save bytes.

## How much it saves

The honest way to compare encoders is at equal damage, not at equal quality numbers. We took a flower photo of 2566 × 3313 pixels (1.26 MB) and measured how far each result strays from it:

- MozJPEG at quality 80: 697,009 bytes, 44.1 dB.
- A standard encoder tuned to the same 44.1 dB: about 790,000 bytes, at quality 71.

That is roughly 12% less for the same error. At quality 80 the standard encoder made a file of 901,240 bytes, but also a more exact one at 50.2 dB. So do not carry over a number from another program. Start at 80 here and judge by eye.

Pictures that were never compressed hard gain far more. A drawn portrait from a phone, 3000 × 4000 pixels, went from 2.40 MB to 476.9 KB at quality 80 and to 102.5 KB at 60.

## The three controls

- Quality: 75 to 85 for photos on a website, 60 to 70 for thumbnails, 90 for pictures that will be edited again.
- Progressive JPEG: the picture appears coarse first and then sharpens while it loads. It is on, since it usually makes files smaller too.
- Color detail: 4:2:0 stores color at half the resolution, which is hard to notice in photos. 4:4:4 keeps it whole. Use that for red text, logos and drawings, where 4:2:0 leaves a colored fringe. Automatic lets the encoder decide.

## When MozJPEG is the wrong tool

Flat graphics belong in PNG or WebP. Our 1920 × 1080 screenshot was 172.5 KB as PNG and 358.6 KB as JPEG, and the letters were worse. The page tells you when a result is heavier than the file you gave it.

A JPG that has already been squeezed will not get much smaller either. Every new save adds a little damage, so go back to the camera file when you have it.

MozJPEG lowers the weight, never the dimensions. A 4000-pixel photo shown 800 pixels wide wastes most of its bytes; resize it first, then run it through here.`,
	features: [
		"The real MozJPEG encoder, compiled to run on your device",
		"Several pictures in one run, with a total at the top",
		"Progressive or baseline files",
		"Choice of 4:2:0 or 4:4:4 color",
		"Size before and after for each file, including when it grew",
		"PNG, WebP and HEIC can be used as the source",
	],
	howToUse: {
		name: "How to optimize a JPEG with MozJPEG",
		steps: [
			{ name: "Add images", text: "Use the camera original or an export at high quality." },
			{ name: "Set Quality", text: "Leave it at 80 for the first try." },
			{ name: "Choose Color detail", text: "Automatic is fine for photos. Take 4:4:4 for graphics with red or blue edges." },
			{ name: "Press Make JPEG", text: "A large phone photo takes a few seconds." },
			{ name: "Compare and download", text: "Read the before and after sizes and look at the preview. Then save the file or the ZIP." },
		],
	},
	faqs: [
		{ question: "Do MozJPEG files work in old programs?", answer: "Yes. They follow the JPEG standard, so browsers, phones and print shops read them like any other JPG. A few very old devices dislike progressive files; switch that off for them." },
		{ question: "Is this lossless?", answer: "No. The picture is encoded again. The project also has a lossless mode for existing JPGs, which this page does not offer." },
		{ question: "MozJPEG or WebP?", answer: "WebP is usually smaller. MozJPEG is the choice when the file must be a JPG, for example in emails, shops and older systems." },
		{ question: "Why is my file larger than before?", answer: "It was saved at a lower quality earlier, or it is a graphic that suits PNG better. Lower the quality or keep your file." },
		{ question: "Is camera data kept?", answer: "No. Date, location and camera model are left out, which also saves a few kilobytes." },
	],
	seoDescription: "Encode photos with MozJPEG in your browser. One photo came out about 12% lighter than from a standard encoder at the same error. Several files at once.",
};
