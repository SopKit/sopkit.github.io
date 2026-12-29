import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A proforma invoice shows a buyer what the final invoice will look like, before anything is shipped or paid. Buyers use it to approve a purchase, open a letter of credit or arrange an import licence. This form prints one with HS codes, delivery terms, country of origin and freight, and it states clearly that it is not a tax invoice.

## Where it sits in a sale

A quotation offers a price. The proforma follows when the buyer says yes in principle and needs a formal paper for their bank or manager. The commercial or tax invoice comes with the goods. Only that last one is entered in your sales accounts and used for tax, so give proformas a number series of their own, for example PF-0001.

## Details a customs officer or bank reads first

- HS code: the first six digits are the same worldwide, and importing countries add their own after them
- Delivery terms: an Incoterms rule with a named place, such as FOB Mumbai or CIF Hamburg
- Country of origin: where the goods were made, not where you ship from
- Net and gross weight: needed for freight and for some import licences
- Freight and insurance: kept on its own line, because customs may treat it separately from the goods

None of these is filled in for you. Leave one empty and it does not appear on the paper.

## The sample shipment

500 printed cotton bags at $2.40 are $1,200.00 and 2 sample sets at $35.00 are $70.00, together $1,270.00. Add $180 for freight and insurance and the proforma total is $1,450.00.

## Payment before shipping

Many exporters ask for an advance against the proforma. Put your bank name, account number and SWIFT code under Notes and bank details. Fraudsters copy such papers and change the account, so tell the buyer to confirm it by phone if they ever receive new bank details.`,
	features: [
		"HS code column and country of origin",
		"Incoterms rule and named place",
		"Freight and insurance on a separate line",
		"Second address when the goods go elsewhere",
		"Validity date and payment terms",
		"Printed statement that the paper is not a tax invoice",
	],
	howToUse: {
		name: "How to prepare a proforma invoice",
		steps: [
			{ name: "Set number and validity", text: "Fill in Proforma number, Date and Valid until." },
			{ name: "Name seller and buyer", text: "Write full addresses with the country, as the bank will compare them." },
			{ name: "Describe the goods", text: "Add the HS code, quantity and unit price of each product." },
			{ name: "Complete the trade terms", text: "Enter Delivery terms, Country of origin and weights if the buyer needs them." },
			{ name: "Add freight and bank details", text: "Then download the PDF, or print and sign it." },
		],
	},
	faqs: [
		{ question: "Can a buyer pay against a proforma invoice?", answer: "Yes, advance payments are often made that way. Issue the real invoice afterwards and mention the amount already received." },
		{ question: "Can I claim input tax from a proforma?", answer: "No. Tax credit needs the final tax invoice." },
		{ question: "Will customs accept it?", answer: "For samples and goods without sale some do. For goods that were sold, customs asks for the commercial invoice." },
		{ question: "Should the final invoice match the proforma exactly?", answer: "It should match in goods, price and terms if a letter of credit is involved, since banks refuse papers that disagree. Tell the buyer about any change first." },
		{ question: "Is a signature necessary?", answer: "Some banks and licence offices want one, often with a company stamp. Print the page and sign on the line at the bottom." },
	],
	seoDescription: "Prepare a proforma invoice for export or advance payment with HS codes, Incoterms, origin, freight, validity and bank details, and save it as a PDF.",
};
