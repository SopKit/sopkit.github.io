import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Write a price quotation or estimate with your items, GST or another tax, a validity date and your terms, and send it as a PDF. The paper ends with two signature lines, so a client can accept by signing and returning it.

## What makes a quotation hold up later

Arguments after a job usually come from what the quotation left out. Four things prevent most of them:

- A subject that names the job, not only "Quotation"
- One line per deliverable, so a client can drop one without a new negotiation
- A date until which the price holds
- Terms that say when you are paid and what costs extra

The sample terms ask for 50% in advance and say that work outside the listed items is quoted separately. Replace them with your own.

## Sample: a small website

Website design and development for ₹25,000 and a year of hosting for ₹6,000 come to ₹31,000. With 18% GST of ₹5,580 the total is ₹36,580. Give a 10% discount and the tax is charged on ₹27,900 instead, which makes ₹32,922. The discount shows as its own line, so the client sees what you gave away.

## Quotation, estimate or quote

In everyday use a quotation or quote is a fixed price, and an estimate is your best guess that may change. The heading on the paper matters if there is a dispute, so choose Estimate when you cannot yet see the whole job, and write in the terms how far the price may move.

## From quotation to invoice

A quotation is not a tax document. You may show the expected GST, but the customer cannot claim credit from it. After acceptance, issue an invoice with its own number and mention the quotation number there. Registered sellers in India need a tax invoice with GSTIN and HSN codes for that step.`,
	features: [
		"Quotation, Estimate or Quote as the heading",
		"Valid until date, set 15 days ahead until you change it",
		"Optional HSN/SAC code column",
		"Discount shown before tax",
		"Space for terms, and lines for both signatures",
		"Several pages with the column titles repeated when the list is long",
	],
	howToUse: {
		name: "How to write a quotation",
		steps: [
			{ name: "Name the job", text: "Fill in the quotation number, Valid until and Subject." },
			{ name: "Enter yourself and the client", text: "Your details go under From, the client under Prepared for." },
			{ name: "Price each item", text: "Use Quantity and Unit price without tax. Codes are optional." },
			{ name: "Set tax, discount and terms", text: "Change GST to VAT or sales tax in the Tax name box if you work elsewhere." },
			{ name: "Send the PDF", text: "Download it and attach it to your mail or WhatsApp message." },
		],
	},
	faqs: [
		{ question: "Is a quotation legally binding?", answer: "Once the client accepts it, a fixed quotation is normally treated as an agreement on price. The rules differ by country, and a validity date limits how long the offer stands." },
		{ question: "How long should a quotation be valid?", answer: "Two to four weeks suits most services. Use a shorter time when material prices move quickly." },
		{ question: "Should I show GST separately?", answer: "Yes if you are registered, because business clients compare prices without tax. If you are not registered, set the rate to 0 and no tax line is printed." },
		{ question: "Can I quote options for the client to choose from?", answer: "Send one quotation per option. Two totals on one page leave it unclear which one was accepted." },
		{ question: "The PDF says Rs. instead of ₹. Can I change that?", answer: "Use Print / Save as PDF. Your browser's own fonts include the rupee sign, the font inside the direct download does not." },
	],
	seoDescription: "Write a quotation or estimate with items, GST or other tax, discount, validity date, terms and signature lines. Print it or send it as a PDF.",
};
