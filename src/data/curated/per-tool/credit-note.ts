import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A credit note reduces or cancels an invoice you have already sent. Use it for returned goods, an overcharge, a short delivery or a discount agreed later. You enter the original invoice, the reason and the amount, and the page makes a PDF for your customer and your books.

## Never edit the old invoice

Once an invoice is out, the customer may have entered it in their accounts or claimed tax on it. Changing your copy leaves two different versions of the same number. A credit note keeps both papers true: the invoice shows what you charged, the credit note shows what you took back.

## How much to credit

Credit only what changed, at the price and tax rate of the original. In the example a customer returns 2 desk lamps that were billed at $38.00 with 10% tax. The credit is $76.00 plus $7.60 tax, $83.60 in all. The other lines of that invoice stay as they are.

To cancel a whole invoice, repeat all of its lines. If you charged too little, a credit note is the wrong paper; send a second invoice or a debit note for the difference.

## Indian GST rules

A registered supplier issues a credit note under section 34 of the CGST Act when the taxable value or the tax was too high, goods came back, or the supply was poor. Rule 53 asks for:

- Your name, address and GSTIN
- The words "Credit Note", a serial number and the date
- The customer's name, address and GSTIN if registered
- The number and date of the original invoice
- The taxable value, rate and tax credited
- A signature

There is one tax line here. For a sale inside a state write "CGST + SGST" as the tax name with the full rate. Set the original invoice date, because the rule wants it and the box starts empty. Notes for a financial year also have to be reported in a GST return before a deadline in the following year, so do not leave them for later.

## Refund or set-off

The paper does not move money. Say in the notes whether you will pay the amount back or take it off the next bill. The sample text assumes the second.`,
	features: [
		"Original invoice number is required, so the credit can be traced",
		"List of common reasons",
		"Tax credited at the rate you originally charged",
		"Heading as Credit Note or Credit Memo",
		"Signature line for the authorised person",
		"PDF in A4 or Letter size",
	],
	howToUse: {
		name: "How to issue a credit note",
		steps: [
			{ name: "Point to the invoice", text: "Enter Original invoice number and Original invoice date." },
			{ name: "Choose the reason", text: "Pick one from Reason for the credit. Explain anything unusual in the notes." },
			{ name: "Enter what you are taking back", text: "Use the quantity returned and the price from the invoice, as positive numbers." },
			{ name: "Match the tax rate", text: "Type the rate that was on the invoice, even if the rate has changed since." },
			{ name: "Send and file it", text: "Give the PDF to the customer and keep a copy next to the invoice." },
		],
	},
	faqs: [
		{ question: "Is a credit note the same as a refund?", answer: "No. It lowers what the customer owes. A refund is the payment you make if they have already paid." },
		{ question: "Should amounts be negative?", answer: "Enter them as positive numbers. The heading already says that the total is a credit." },
		{ question: "Can one credit note cover several invoices?", answer: "This form refers to one invoice, which is the clearest for both sides. Make one note per invoice." },
		{ question: "Does it need its own number series?", answer: "It needs a unique number, and a separate series such as CN-0001 makes it easy to find." },
		{ question: "What is a debit note then?", answer: "The opposite: it raises the amount owed, for example when you billed too few units." },
	],
	seoDescription: "Issue a credit note for returned goods or an overcharge, with the original invoice number, reason, tax credited and a signature line, saved as a PDF.",
};
