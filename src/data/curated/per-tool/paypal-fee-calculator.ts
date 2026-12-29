import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A US seller who takes 100 dollars through PayPal Checkout pays a fee of 3.98 and keeps 96.02. That is 3.49% plus 49 cents. Choose your country, how you are paid and where the buyer is, and this page works out the fee, what you receive, and how much to ask for if you want to keep a round amount.

## The rates it fills in

The figures come from PayPal's own merchant fee schedules and were checked on 29 December 2026. The US schedule was last updated on 23 November 2026, and the one PayPal has dated 11 January 2027 lists the same rates.

In the United States:

- PayPal Checkout, Guest Checkout, Venmo and most invoices: 3.49% + 0.49
- Goods and Services payments sent from the app: 2.99% with no fixed fee
- Standard credit and debit card payments: 2.99% + 0.49
- Pay Later: 4.99% + 0.49
- QR code: 2.29% + 0.09
- A buyer in another country: 1.5% more

In the United Kingdom, from the schedule of 1 October 2026:

- Most sales: 2.9% + 0.30
- A card payment by someone without a PayPal account: 1.2% + 0.30
- Buyers in the EEA add 1.29%, and buyers anywhere else add 1.99%

For any other country choose Another country and type the percentage and fixed fee from PayPal's fee page for it. All the rates stay open to change, which also covers a discount you have agreed with PayPal.

## Small payments cost the most

The fixed part weighs heavily on low prices. At US checkout rates a sale of 5.00 costs 0.66, or 13.2% of the money. At 25.00 the share is 5.44%, and at 1,000.00 it is 3.54%. PayPal has a separate Micropayments rate of 4.99% + 0.09 that you can apply for. It is cheaper for payments below about 26.67 and dearer above that.

## Asking for the right amount

To keep 100.00 you cannot simply add 3.98, because PayPal also takes its percentage from the part you added. Add the fixed fee first, then divide: (100 + 0.49) ÷ (1 − 0.0349) = 104.12. The line To keep shows this figure. Before you put the fee on a customer's bill, read PayPal's user agreement and your local law, since surcharges are restricted in many places.

## Not included

Currency conversion is separate. PayPal builds a margin into its exchange rate, which the US schedule puts at 3% or 4% depending on the type of transaction. Chargeback and dispute fees, instant transfers to a bank, and monthly plans are not counted either. If you refund a buyer, PayPal keeps the fee you paid on the original sale.`,
	features: [
		"Standard US and UK merchant rates with the date of PayPal's schedule",
		"Every percentage and fixed fee can be changed",
		"International surcharge by where the buyer is",
		"The amount to ask for if you want to keep a set sum",
		"Fee as a share of the payment, which shows how costly small sales are",
	],
	howToUse: {
		name: "How to calculate a PayPal fee",
		steps: [
			{ name: "Enter the payment", text: "Type the full sum the buyer sends in Payment amount." },
			{ name: "Choose your country", text: "Set Your PayPal account is in. Pick Another country if yours is not listed." },
			{ name: "Describe the sale", text: "Set How you are paid and Where the buyer is. The boxes under Rates used change with them." },
			{ name: "Compare with your account", text: "Correct the rates if PayPal gave you different ones, then read You receive." },
		],
	},
	faqs: [
		{ question: "How much does PayPal take from 100 dollars?", answer: "3.98 for a US checkout payment from a US buyer, 2.99 for Goods and Services sent from the app, and 5.48 at checkout when the buyer is in another country." },
		{ question: "Is there a fee for friends and family payments?", answer: "This page covers sales only. Personal payments have their own rules, and they should not be used for goods because the buyer gets no purchase protection." },
		{ question: "Who pays the PayPal fee, the buyer or the seller?", answer: "The seller. The buyer pays the listed price, and the fee is taken before the money reaches the seller's balance." },
		{ question: "Do I get the fee back if I refund a customer?", answer: "No. PayPal's US schedule says there is no charge for making the refund, but the fee paid on the original payment is not returned." },
		{ question: "Is the fee worked out on shipping and tax as well?", answer: "Yes, because it applies to the whole payment. Enter the full amount the buyer sends, not just the price of the item." },
		{ question: "Why does my fee not match?", answer: "You may have a different product, a negotiated rate or a payment in another currency, or PayPal may have changed its rates. Check the transaction details, then type the rate you find there." },
	],
	seoDescription: "Work out PayPal fees for US and UK sellers with rates dated from PayPal's own schedule, or type your own. Shows what you keep and what to charge.",
};
