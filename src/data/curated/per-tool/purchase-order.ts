import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A purchase order tells a supplier exactly what you want to buy, at what price and by when. Complete the form to get a numbered order as a PDF, with item codes, a delivery date, a separate shipping address and a line for the person who authorises it.

## Why send one when a phone call would do

The order is your proof of the price you agreed. When the invoice arrives, compare three papers: the order, the delivery note and the invoice. If quantity and price match on all three, pay it. Accountants call this three-way matching, and it is the cheapest way to catch double billing and short deliveries.

Give every order its own number and ask the supplier to repeat it on their papers. The sample instruction already says so.

## A filled-in order

120 steel brackets at $1.85 and 40 bolt sets at $4.20 make $222.00 and $168.00. The order total is $390.00. If the supplier charges 10% tax and $25 for shipping, enter those and the total becomes $454.00: the tax is taken on the goods, and shipping is added after it. When your supplier taxes shipping as well, add shipping as an item line instead.

## Fields people forget

- Ship to: a warehouse or building site is often not the billing address
- Item code: use the supplier's code, since their picker looks for that and not for your description
- Supplier quote: the number of the offer you are accepting, so the prices in it apply
- Payment terms: "Net 30" means you pay within 30 days of the invoice

## Once it is sent

An order usually becomes a contract when the supplier confirms it or ships. To change it afterwards, send a new version with the same number and a suffix, such as PO-0001-B, and say that it replaces the earlier one.`,
	features: [
		"Deliver by date, payment terms and shipping method on the order",
		"Ship to address when it differs from the buyer's",
		"Item code column that hides itself when unused",
		"Shipping added after tax",
		"Authorisation line for a signature",
		"Paste an item list straight from a spreadsheet",
	],
	howToUse: {
		name: "How to create a purchase order",
		steps: [
			{ name: "Number and date the order", text: "Set PO number, Deliver by and Payment terms." },
			{ name: "Enter Buyer and Supplier", text: "Add Ship to only if the goods go to another address." },
			{ name: "List what you are ordering", text: "Description, Item code, Quantity and Unit price for each line." },
			{ name: "Add tax and shipping", text: "Leave them at 0 if the supplier's quote already includes them." },
			{ name: "Authorise and send", text: "Download the PDF, sign it if your company requires that, and mail it to the supplier." },
		],
	},
	faqs: [
		{ question: "What is the difference between a purchase order and an invoice?", answer: "The buyer sends the order before delivery. The seller sends the invoice to be paid." },
		{ question: "Can I create an order for services?", answer: "Yes. Use hours or a fixed fee as the quantity and price, and put the period or milestone in the description." },
		{ question: "What if I do not know the final price?", answer: "Ask for a quote first and order against its number. An order without a price gives you nothing to check the invoice with." },
		{ question: "Does a small business need purchase orders?", answer: "Not by law in most places. They start to pay off when more than one person buys, or when deliveries come in parts." },
		{ question: "Can I save an order and edit it later?", answer: "Only while the page stays open. Keep the item list in a spreadsheet and paste it again for repeat orders." },
	],
	seoDescription: "Fill in a purchase order with item codes, delivery date, ship-to address, tax, shipping and payment terms, then download the PDF for your supplier.",
};
