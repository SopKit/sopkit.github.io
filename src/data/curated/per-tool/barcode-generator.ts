import type { ManualToolContent } from "../../tool-manual-content";

// Written from barcode() in lib/engines/calculators.js. Check digits compared with the GS1 example 629104150021 -> 3;
// PNG downloads were read back with a separate decoder.
export const content: ManualToolContent = {
	whatItIs: `Type a product number or a code of your own, choose the barcode type, and download the barcode as an SVG for print or a PNG for documents. EAN-13, EAN-8, UPC-A, Code 128 and Code 39 are available.

## Which type do you need?

- EAN-13: goods sold in shops in India, Europe and most of the world. 13 digits.
- UPC-A: goods sold in shops in the United States and Canada. 12 digits.
- EAN-8: packs too small for the 13-digit code. 8 digits, issued separately.
- Code 128: your own labels for stock, parcels, assets and tickets. Letters, digits and symbols.
- Code 39: older industrial systems that ask for it by name. Capital letters, digits and a few signs, and noticeably wider bars for the same text.

If the label never leaves your business, choose Code 128. If a shop will scan it at a till, you need one of the first three.

## A barcode number is not something you make up

Retail numbers come from GS1, the organisation that runs the system through a member office in each country. The company buys a prefix and numbers its products under it. This page draws the bars for a number you already have; it cannot issue one. Invented digits may scan perfectly and still belong to someone else's product.

## The last digit is a check

In EAN and UPC numbers the final digit is worked out from the others, so that a scanner notices a misread. Take the example GS1 uses, 629104150021:

- From the right, multiply the digits by 3 and 1 in turn, and add them up. The sum is 57.
- The next multiple of 10 is 60, and 60 minus 57 is 3.
- The full number is 6291041500213.

Enter the 12 digits and the 3 is added for you. Enter all 13 and it is checked: 6291041500214 is refused, with a message that the digit should be 3. When that happens, compare every digit with your source, because a slip anywhere in the number changes the result. Spaces between groups, as printed under many barcodes, are ignored.

## Printing one that scans

- Use the SVG for labels. It stays sharp at any size, while an enlarged PNG gets soft edges.
- Leave the white space at both ends alone. It is part of the barcode, and text or a box pushed into it is a frequent cause of failed scans.
- Keep dark bars on a light ground. Red bars look white to the red light in many scanners.
- Do not stretch the picture in one direction to fit a label. Change Bar height instead.
- Scan a printed sample before ordering a thousand.

Turn off Print barcode value if your design already shows the number. Leave it on otherwise, since the cashier types those digits when the bars are torn.

## Limits

One barcode is made at a time, up to 120 characters. Long text in Code 128 becomes too wide to scan comfortably well before that, and a QR code is the better choice for a web address. Accented letters, Hindi and other scripts do not exist in these formats.`,
	features: [
		"Five types: EAN-13, EAN-8, UPC-A, Code 128 and Code 39",
		"Adds the EAN or UPC check digit when you leave it out",
		"Refuses a wrong check digit and says which digit belongs there",
		"SVG and PNG files from the same input",
		"Adjustable bar height, from 25 to 1000 pixels",
		"White margin of 11 bar widths on each side, as EAN-13 requires on its left",
	],
	howToUse: {
		name: "How to make a barcode",
		steps: [
			{ name: "Enter the value", text: "Type the number or text under Value. For retail codes you can leave out the last digit." },
			{ name: "Pick the type", text: "Choose it under Barcode type. Code 128 suits internal labels." },
			{ name: "Set the look", text: "Change Bar height (px), and turn Print barcode value on or off." },
			{ name: "Make and download", text: "Press Make barcode, then download barcode.svg or barcode.png." },
		],
	},
	faqs: [
		{ question: "Can I create an EAN or UPC barcode for my product for free?", answer: "You can draw the image here for free, but the number must be licensed from GS1 before shops and marketplaces accept it. Only internal labels can use numbers you choose yourself." },
		{ question: "How is the EAN-13 check digit calculated?", answer: "Multiply the 12 digits by 1 and 3 in turn from the left, add the results, and subtract the sum from the next multiple of 10. For 629104150021 the sum is 57, so the check digit is 3." },
		{ question: "What is the difference between EAN-13 and UPC-A?", answer: "UPC-A has 12 digits and EAN-13 has 13. A UPC-A code read as EAN-13 is the same number with a 0 in front, and the bars are identical." },
		{ question: "Should I download SVG or PNG?", answer: "SVG for printing and design software, PNG for Word, Excel, email and websites. If a PNG has to be larger, raise the bar height and make it again." },
		{ question: "Why does my printed barcode not scan?", answer: "Usually the white margin was cropped, the code was printed too small, or the bars and background are too close in colour. Try a larger print in black on plain white first." },
		{ question: "Can I make many barcodes at once?", answer: "Not on this page. It makes one code each time you press the button." },
	],
	seoDescription: "Make EAN-13, UPC-A, EAN-8, Code 128 or Code 39 barcodes as SVG or PNG. Adds the retail check digit and refuses a wrong one. Does not issue GS1 numbers.",
};
