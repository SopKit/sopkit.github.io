import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make a GST tax invoice, a bill of supply or a plain invoice for a customer in India, then download it as a PDF or print it. You enter the taxable price and the GST rate of each line; the page decides between CGST + SGST and IGST from your state and the place of supply.

## An example with both kinds of tax

A shop in Maharashtra sells 2 office chairs at ₹4,500 each (18% GST) and 10 notebooks at ₹100 each (5% GST). The taxable value is ₹10,000.

- Place of supply Karnataka: IGST ₹1,670, total ₹11,670
- Place of supply Maharashtra: CGST ₹835 and SGST ₹835, total ₹11,670
- Karnataka again, with a 10% discount: taxable value ₹9,000, IGST ₹1,503, total ₹10,503

The discount comes off first and the tax is worked out on what is left. It is shared between the lines by value, so each rate is charged on the right amount.

## What the checklist looks for

Rule 46 of the CGST Rules lists what a tax invoice must show. Under the preview the page tells you what is still missing: your name, address and GSTIN, a number of up to 16 characters, the date, the customer, an HSN or SAC code for each line, and the address of an unregistered customer when the taxable value is ₹50,000 or more. A GSTIN is tested with its own check character, which catches most typing mistakes. That test cannot tell you if the registration is still active, so look the number up on the GST portal for a new customer.

The list is a help, not a lock. You can still save an unfinished invoice.

## Which document type to pick

Registered sellers of taxable goods and services issue a tax invoice. A bill of supply is for exempt supplies and for composition dealers, who may not collect GST; choosing composition adds the sentence the rules require. If you are not registered, use the plain invoice, which has no GST columns.

For exports, set the place of supply to "Outside India (export)" and tick the LUT box if you ship without paying IGST. The correct endorsement is printed at the bottom.

## Good to know before you send it

- Since 22 September 2025 most goods and services are taxed at 5%, 18% or 40%. The rate for your product depends on its HSN or SAC code, and the page does not look it up.
- Businesses above the e-invoicing turnover limit must report invoices to the government portal and print the QR code it returns. This page does not do that.
- The downloaded PDF writes "Rs." because its built-in font has no rupee sign. Print / Save as PDF keeps ₹ and prints Hindi and other scripts too.`,
	features: [
		"CGST with SGST or UTGST, or IGST, chosen from the two states",
		"A different GST rate on every line, with a summary per rate",
		"Discount taken off before tax, as a percentage or an amount",
		"GSTIN check character test for you and your customer",
		"Reverse charge, export under LUT and composition wording",
		"Total in words with lakh and crore, and rounding to the rupee",
		"Draft file you can save and open again next month",
	],
	howToUse: {
		name: "How to make a GST invoice",
		steps: [
			{ name: "Choose the document type", text: "Pick tax invoice, bill of supply or invoice, then set the invoice number and date." },
			{ name: "Enter both parties", text: "Fill in Your business and Customer, and check that Place of supply shows the right state." },
			{ name: "Add the items", text: "Give each line a description, HSN or SAC code, quantity, unit, rate without tax and GST (%)." },
			{ name: "Clear the checklist", text: "Read what is still missing for a valid GST invoice and correct it." },
			{ name: "Save the invoice", text: "Press Download PDF or Print / Save as PDF. Save draft file keeps your details for the next one." },
		],
	},
	faqs: [
		{ question: "When is IGST charged instead of CGST and SGST?", answer: "When the place of supply is in a different state from the seller, or outside India. Within one state the same total rate is split in two halves." },
		{ question: "Can I enter prices that already include GST?", answer: "Enter the price without tax. To take the tax out of an inclusive price, divide it by 1 plus the rate: ₹1,180 at 18% is ₹1,000." },
		{ question: "How long may an invoice number be?", answer: "Up to 16 characters, using letters, digits, a hyphen or a slash, and unique within the financial year. INV/26-27/001 fits." },
		{ question: "Who needs an HSN code on the invoice?", answer: "The number of digits you need depends on your turnover: 4 digits up to ₹5 crore and 6 digits above it. Some small sellers may leave it out on sales to unregistered customers." },
		{ question: "Are my customer details stored anywhere?", answer: "No. The invoice exists in the open tab, and in the draft or PDF file if you save one." },
		{ question: "Can I use it for a foreign client?", answer: "Yes. Choose the export place of supply and the currency of the contract. The amount in words appears for rupee invoices only." },
	],
	seoDescription: "Make a GST tax invoice or bill of supply with CGST, SGST or IGST worked out from the states, a rule 46 checklist, amount in words and a PDF to download.",
};
