import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `18% GST on ₹2,500 is ₹450, so the invoice total is ₹2,950. For a buyer in your own state the ₹450 is written as ₹225 CGST and ₹225 SGST. For a buyer in another state it is one line of ₹450 IGST. Choose Add GST for this direction, and Remove GST when all you have is a price with tax inside it.

## The rates in force

From 22 September 2025 most goods and services fall into one of these:

- 5% for daily essentials, many medicines and packaged food
- 18% for most other goods and services
- 40% for a short list, such as aerated drinks, large cars and most tobacco products
- 3% for gold and silver jewellery
- Nil for items like fresh milk, unbranded grain and education by schools

The 12% and 28% slabs were closed on that date. Most of what was at 12% moved to 5%, and most of what was at 28% moved to 18%. The October 2026 meeting of the GST Council left the rates alone. The date of the last check is printed under the rate buttons.

The calculator does not know which rate your product carries. That depends on its HSN or SAC code, and the rate list on the CBIC GST portal is the place to look it up.

## Getting the tax out of an MRP

An MRP always includes GST. A shelf price of ₹1,180 at 18% is ₹1,000 plus ₹180:

Price before GST = price with GST × 100 ÷ (100 + rate)

Taking 18% off ₹1,180 would leave ₹967.60, which is ₹32.40 too low, because the tax was never charged on the full ₹1,180.

## Same state or different states

What decides is the place of supply, usually where the goods are delivered, compared with the state where the seller is registered. Within one state the centre and the state each take half. In a union territory without its own legislature, such as Chandigarh, the second half is called UTGST. The customer pays the same total in every case.

## Paise and invoices

CGST and SGST are each rounded to the paisa, and they must be equal, so the total can be a paisa away from a single rounding. ₹99.99 with 5% inside splits into ₹95.23, ₹2.38 and ₹2.38, and the three add up exactly. Billing software may round per item and then round the invoice to a whole rupee, which explains small gaps.

## Older bills

To check an invoice from before the change, type 12 or 28 in the rate box. The box takes any rate from 0 to 100, including decimals.`,
	features: [
		"Adds GST to a price or takes it out of an MRP",
		"One-tap rates: 5%, 18%, 40% and 3%",
		"Any other rate typed by hand, including 12% and 28% for old invoices",
		"CGST and SGST for the same state, IGST for another",
		"Tax lines that always add up to the total, to the paisa",
		"Every line copied at once for a quotation or message",
	],
	howToUse: {
		name: "How to calculate GST",
		steps: [
			{ name: "Choose Add GST or Remove GST", text: "Remove GST is for MRPs and any other price that already has tax in it." },
			{ name: "Type the price", text: "Commas and paise are accepted." },
			{ name: "Pick the GST rate", text: "Press a rate button, or type the percentage." },
			{ name: "Say where the buyer is", text: "Buyer and seller are in the same state gives CGST and SGST. Different states gives IGST." },
			{ name: "Copy result", text: "The button copies the price, each tax line and the total." },
		],
	},
	faqs: [
		{ question: "How do I calculate 18% GST?", answer: "Multiply the price by 0.18 for the tax, or by 1.18 for the total. ₹1,000 becomes ₹1,180." },
		{ question: "Are the 12% and 28% slabs gone?", answer: "For most goods and services, yes, since 22 September 2025. They still matter for invoices and credit notes about earlier supplies." },
		{ question: "Why must CGST and SGST be the same?", answer: "Each is half of the GST rate by law. An 18% supply is always 9% and 9%." },
		{ question: "Does a customer in another state pay more?", answer: "No. IGST at 18% equals CGST and SGST at 9% each. Only the split between governments changes." },
		{ question: "Is GST charged before or after a discount?", answer: "After, if the discount is shown on the invoice. Enter the price that remains once the discount is taken off." },
	],
	seoDescription: "Add GST to a price or take it out of an MRP at 5%, 18%, 40% or any other rate. Shows CGST and SGST or IGST to the paisa, with rates checked in December 2026.",
};
