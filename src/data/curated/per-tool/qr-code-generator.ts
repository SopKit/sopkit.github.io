import type { ManualToolContent } from "../../tool-manual-content";

// Quiet zone of 4 modules: qrcode.com/en/howto/code.html. Level M 15%, Q or H for dirty places: qrcode.com/en/about/error_correction.html
export const content: ManualToolContent = {
	whatItIs: `Type a link or some text and this page draws the QR code for it, then reads the drawing back with a second program to check that it works. You choose the two colours, the size, the border and the strength, and you can put a small logo in the middle.

## What the read-back tells you

One library draws the code and a different one, jsQR, decodes the finished picture. Under the preview you see either that it was read correctly or that it was not. A yellow pattern (#ffff00) on white fails: the two colours have a contrast of only 1.07 to 1. Grey #999999 on white, at 2.85 to 1, still gets a warning. Navy #1f3a68, at 11.3 to 1, is as good as black.

A pass here means that the file is sound. It does not cover a glossy menu under a lamp or a code printed 8 mm wide, so scan a printed copy with two phones before you order five hundred.

## Shorter text makes bigger squares

A code grows with its content, and the squares shrink to fit. Two versions of one menu link at level M:

- https://example.com/menu has 24 characters and gives 25 by 25 squares
- the same link with three tracking tags has 89 characters and gives 41 by 41 squares

On a 3 cm sticker that is the difference between squares of about 0.9 mm and 0.6 mm, border included. The most this page can hold at level L is 2,953 characters of plain English text. Letters outside basic Latin and emoji use up two to four times as much room each.

## Strength and logo

Error correction repeats part of the data so that a scratched code still reads. M is a good start. Q or H suits a place where the code gets dirty or rubbed, at the price of more squares: the long link above goes from 41 to 53 at level H.

A logo hides squares, so adding one sets the strength to H, and the read-back then checks that the rest is enough.

## Border and direction of contrast

The QR standard asks for an empty border four squares wide on every side. Less than that is allowed here, with a warning, for designs that already have white space around the code. A pale pattern on a dark ground is flagged as well. In our tests one decoder read white on black and another did not, and phones differ in the same way.

## PNG, SVG and later changes

Use PNG for screens and chat. Printed at 300 dots per inch, a 1,024 pixel file is 8.7 cm wide. SVG has no pixels, so it suits a poster or a van. The link is stored in the squares themselves: the code has no expiry date, and it cannot be pointed somewhere else after printing. If the address may change, print the address of a page you control and change that page.`,
	features: [
		"Decodes every finished picture with a second library and shows the result",
		"PNG from 128 to 2,048 pixels, and SVG",
		"Error correction L, M, Q or H",
		"Logo in the centre, with strength set to H by itself",
		"Contrast, border and square-size warnings in plain words",
		"The link goes straight into the pattern, with no redirect and no expiry",
	],
	howToUse: {
		name: "How to make a QR code that scans",
		steps: [
			{ name: "Fill in Link or text", text: "Start a link with https:// so that phones offer to open it." },
			{ name: "Set the look", text: "Pattern colour, Background colour, Size in pixels, Blank border in squares and Error correction all update the preview at once." },
			{ name: "Read the line under the code", text: "Change the colours or the size if it says that the code could not be read." },
			{ name: "Save it", text: "Download PNG for screens, Download SVG for print." },
		],
	},
	faqs: [
		{ question: "Do these QR codes expire?", answer: "No. The text is in the pattern and there is no service in between that could switch it off. The code stops being useful only if the page it points to disappears." },
		{ question: "Can I change the link after printing?", answer: "Not in the code itself. Point it at a page or redirect on your own site, and change that when you need to." },
		{ question: "How small can I print it?", answer: "Count the squares shown under the preview and aim for at least half a millimetre each. A code of 25 squares with its border is then about 1.7 cm wide." },
		{ question: "Which error correction level should I choose?", answer: "M for paper and screens. Q or H for outdoor signs, packaging, or anything with a logo on it." },
		{ question: "Why does the page say that my colours are too close?", answer: "Scanners see brightness, not colour. Red on green can look strong to you and nearly equal to a camera." },
		{ question: "Can I count how many people scan it?", answer: "Not from the code. Add a tag such as ?from=poster to the link and look for it in your own site statistics." },
	],
	seoDescription: "Make a QR code for a link or text in your colours, with a logo and error correction. Each code is decoded again to prove it scans. PNG to 2,048 px, or SVG.",
};
