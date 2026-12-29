import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Fill in who paid, what for and how, and you get a receipt to print or save as a PDF. The same form makes a bill: change the heading and it asks for a due date and shows the amount still owed.

## Receipt or bill?

A bill asks for money. A receipt proves that money arrived. If your customer has not paid yet, choose Bill and set the date by which you expect payment. When the payment comes in, switch the heading to Receipt, add the payment method and send it again with the same items.

## Part payments and change

The example on the page is a coffee service for $45.00 and twelve pastries at $3.50, together $87.00. Leave Amount received empty and the receipt says the full $87.00 was paid. Type 50 there and it prints two lines: amount paid $50.00, balance due $37.00. A customer who hands over $100 gets a receipt with $13.00 change.

## What to put on it

For most small sales these are enough:

- Your name or shop name with an address or phone number
- A number that you use only once, and the date
- What was sold, with quantity and price
- The tax, if you are registered to charge it
- The way it was paid, and the transaction reference for a card, UPI or bank payment

Landlords, tutors and clubs can write the period in the description, such as "Tuition, March 2027". Indian tenants who need proof for HRA should use a rent receipt with the landlord's PAN instead.

## Numbering

Keep one series and never reuse a number. R-0001, R-0002 and so on is fine. If a receipt has a mistake, keep a copy marked as cancelled and issue the next number, so that your records have no unexplained gap.`,
	features: [
		"Headings for Receipt, Cash Receipt, Payment Receipt, Bill and Cash Memo",
		"Balance due or change worked out from the amount received",
		"Due date when you make a bill",
		"Discount and one tax with the name you choose",
		"Logo, A4 or Letter paper and 15 currencies",
		"Lines can be pasted from a spreadsheet",
	],
	howToUse: {
		name: "How to make a receipt",
		steps: [
			{ name: "Pick the document heading", text: "Leave it on Receipt for money you have, or choose Bill for money you are owed." },
			{ name: "Fill in the number, date and payment method", text: "Add the payment reference if there is one." },
			{ name: "List the items", text: "Add line gives you another row. Paste rows takes several at once." },
			{ name: "Enter what you received", text: "Only needed when it is not the exact total." },
			{ name: "Print or save", text: "Look at the preview, then press Download PDF or Print / Save as PDF." },
		],
	},
	faqs: [
		{ question: "Can a customer use this receipt for tax or a refund?", answer: "Usually yes, if it names the seller, the date, the items and the tax. Whether an authority or a shop accepts it is their decision." },
		{ question: "Do I have to sign it?", answer: "Most countries do not ask for a signature on a sales receipt. If yours does, sign the printed copy." },
		{ question: "How do I make a receipt for a deposit?", answer: "Enter the full price as the item and the deposit as Amount received. The paper then shows what is left to pay." },
		{ question: "Can I print on a narrow till roll?", answer: "The layout is made for A4 and Letter. A thermal printer would need software made for it." },
		{ question: "Will it remember my shop details?", answer: "Not after you close the tab. Keep the page open while you write several receipts, and change only the customer and items." },
	],
	seoDescription: "Write a receipt or a bill with items, tax, part payments and change, then print it or save a PDF. Choose the heading, currency, logo and paper size.",
};
