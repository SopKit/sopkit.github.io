import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A packing slip is the list inside the box: what was ordered, what is in this parcel and what will follow. It carries no prices, so it can go with a gift or to a warehouse. Enter the order and the lines here, then print the slip or save it as a PDF.

## Ordered, shipped, to follow

Each line has two quantities. The sample order has 24 blue mugs, all shipped, and 12 white mugs, of which 8 are in the box. The slip prints 4 under "To follow" for the white ones, and 36 units ordered against 32 shipped at the bottom. A customer who opens the box can see at once that the missing four are late and not lost.

If a line is out of stock, keep it on the slip with 0 shipped. Leaving it out makes people think you forgot it.

## Packing slip, packing list or delivery note

- Packing slip: goes inside or on one parcel, for the person who unpacks it
- Packing list: describes a whole shipment with its packages and weights, and is often asked for in export
- Delivery note: is signed by the receiver as proof that the goods arrived

The three overlap, so the form lets you change the heading and has lines for "Packed by" and "Received by" in every case. For export, fill in the number of packages and the total weight.

## Where to put it

For parcels, lay it on top of the goods before you close the box, or use a pouch on the outside. For a pallet, fix one copy to the wrap and send another ahead by mail so that the receiver can plan. In a shipment of several boxes, print one slip for each box and write "Box 1 of 3" in the note.

## Checking before you seal

The person who packs counts from the slip and not from memory, then signs it. If a customer reports a missing item later, the signed copy tells you who to ask.`,
	features: [
		"Works out what is still to follow on each line",
		"No prices anywhere on the page",
		"SKU column, order number, carrier and tracking number",
		"Headings for a slip, a packing list or a delivery note",
		"Lines for the packer and the receiver to sign",
	],
	howToUse: {
		name: "How to make a packing slip",
		steps: [
			{ name: "Enter the order", text: "Fill in Order number, and Carrier and Tracking number if you have them." },
			{ name: "Set the addresses", text: "Shipped from is your warehouse. Ship to is where the parcel goes." },
			{ name: "Type both quantities", text: "Put the full order under Ordered and the content of this parcel under Shipped." },
			{ name: "Print it", text: "Choose A4 or Letter, press Print / Save as PDF and put the sheet in the box." },
		],
	},
	faqs: [
		{ question: "Should a packing slip show prices?", answer: "No. Prices belong on the invoice, and leaving them off protects gift orders and trade prices." },
		{ question: "Is a packing slip required by law?", answer: "Not for most domestic parcels. Customs in many countries wants a packing list for exports, and carriers may ask for one with dangerous goods." },
		{ question: "Can I paste the lines from my shop system?", answer: "Yes. Open Paste rows and use description, ordered and shipped in that order. With two columns the shipped quantity is taken as the full order." },
		{ question: "How do I show the items sent later?", answer: "Make a new slip with the same order number when the rest goes out, and list only the remaining lines." },
		{ question: "Can it print a barcode?", answer: "No. The tracking number is printed as text." },
	],
	seoDescription: "Print a packing slip, packing list or delivery note with ordered, shipped and to-follow quantities, SKUs and tracking number, without any prices.",
};
