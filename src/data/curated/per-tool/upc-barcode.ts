import type { ManualToolContent } from "../../tool-manual-content";

// Sizes and quiet zones: GS1 Canada EAN/UPC Symbol Reference. Numbers: gs1us.org/upcs-barcodes-prefixes
export const content: ManualToolContent = {
	whatItIs: `Give this page the 11 or 12 digits of your UPC and it draws the UPC-A barcode for the pack at its true printed size, as SVG and PNG. With 11 digits it works out the last one. With 12 it checks yours and refuses a number with a typing mistake.

## The check digit by hand

Take 03600029145, which is a full number without its last digit.

- Add the 1st, 3rd, 5th, 7th, 9th and 11th digits: 0 + 6 + 0 + 2 + 1 + 5 = 14, times 3 is 42
- Add the other five: 3 + 0 + 0 + 9 + 4 = 16
- 42 + 16 = 58, and 2 more reach the next multiple of ten

The last digit is 2 and the barcode is 0 36000 29145 2. If one digit is typed wrongly, the sum no longer fits, and this is how a till notices a bad scan.

## Four sizes, in millimetres

GS1, the body behind these numbers, allows retail barcodes from 80% to 200% of the normal size. The widths below include the blank margins at both sides, which are part of the symbol.

- 80%: 29.8 mm, the smallest allowed
- 100%: 37.3 mm, the normal choice
- 150%: 55.9 mm
- 200%: 74.6 mm, the largest

The SVG carries these sizes, so it arrives in a layout program ready to place. Do not stretch it, and do not crop the white margins to win space. The margins tell the scanner where the code starts.

Print dark bars on a pale ground. Red bars look white to the red light of a scanner, so red and orange are out, whatever the brand colours are. Black on white always works.

## One product, three ways to write it

A UPC-A number is also a valid EAN-13 when you put a zero in front, and a GTIN-14 with two zeros. Forms from marketplaces ask for one or the other, so the page lists all three. European tills read UPC-A without any change.

## This page draws numbers, it does not issue them

The number has to be yours. GS1 US sells a single one or a company prefix for a whole range, and there is a GS1 office for most countries. The bars from an invented number look right, but that number may already belong to another company, and a shop or marketplace that looks it up will see that. Numbers resold on auction sites have the same weakness.

For your own shelves, where nobody else scans the label, Code 128 is the better pick because it takes letters and any length.`,
	features: [
		"Adds or checks the twelfth digit",
		"SVG in real millimetres at 80, 100, 150 or 200 percent",
		"PNG with 10 pixels for each bar unit, no blurred edges",
		"Quiet margins included at both sides",
		"Same number shown as EAN-13 and GTIN-14",
		"Optional digits under the bars",
	],
	howToUse: {
		name: "How to make a UPC-A barcode",
		steps: [
			{ name: "Type the number", text: "UPC number takes 11 or 12 digits. Spaces and hyphens are ignored." },
			{ name: "Choose Printed size", text: "100% unless the pack is too small. Go no lower than 80%." },
			{ name: "Keep Print the digits on", text: "A cashier types them when the scanner fails." },
			{ name: "Download the SVG", text: "Send it to the printer, and ask for a proof that you can scan." },
		],
	},
	faqs: [
		{ question: "Is a UPC barcode free?", answer: "Drawing it is. The number is not: In December 2026 GS1 US listed a single GTIN at 30 dollars with no yearly fee, and larger packs with a yearly renewal." },
		{ question: "What is the difference between UPC and EAN?", answer: "UPC-A has 12 digits and comes from the United States and Canada, EAN-13 has 13. The bars of a UPC-A are the same as those of the EAN-13 that starts with zero." },
		{ question: "Why does the page reject my number?", answer: "Either a digit is missing or the last one does not fit the rest. The message names the digit it expected, so compare the number with your certificate." },
		{ question: "Can I make the barcode shorter to save space?", answer: "The bars may be cut in height only if there is no other way, since a low barcode is harder to hit at a till. Make the whole symbol smaller first, down to 80%." },
		{ question: "Do I need a new UPC for each colour or size?", answer: "Yes, each version that a customer could order separately needs its own number." },
		{ question: "Can I use it for Amazon?", answer: "The picture, yes. Get the number from GS1 in your own company name, because a marketplace may check who holds it." },
	],
	seoDescription: "Draw a UPC-A barcode from 11 or 12 digits with the check digit worked out. SVG in true size from 29.8 to 74.6 mm wide, plus PNG, EAN-13 and GTIN-14 forms.",
};
