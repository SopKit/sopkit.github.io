import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type the original price and the percentage off to see what you pay and what you save. 25% off 80 is 60, a saving of 20. Two more tabs answer the questions a price tag leaves open: how many percent a reduction really is, and what something cost before the sale.

## Two discounts do not add up

A shop with 25% off and a code for another 10% is not giving you 35%. The code takes 10% off the price that has already been cut:

- 80.00 less 25% is 60.00.
- 60.00 less 10% is 54.00.
- 54.00 out of 80.00 means 32.5% off in total.

Put the code in Extra discount and the page shows the combined figure. The order makes no difference; 10% first and 25% second also ends at 54.00.

## Sales tax at the till

In places where tax is added at checkout, fill in Sales tax. It is charged here on the reduced price, so at 8.25% the example gains 4.46 and comes to 58.46. Some coupons are treated differently: when a manufacturer pays the shop back for its coupon, a tax office may count the price before the coupon. If your receipt is a little higher than this result, that is a likely reason.

## Checking a price tag

Percent off compares two prices. From 80 to 60 is 25%, which is how you find out what "now only 60" is worth. If the second price is the higher one, the page says how much more it is.

Original price works in the other direction. A jacket at 60 after 25% off used to cost 80. The usual slip is to add 25% to 60, which gives 75. The discount was a quarter of the old price, not of the new one, so the sale price has to be divided by 0.75.

## What it cannot tell you

Whether the "was" price is honest is another matter. A percentage is only as good as the price it starts from, so compare with what other shops ask today. For offers such as three for two, work out the total first: paying for two out of three is 33.33% off, provided you wanted three.`,
	features: [
		"Sale price, percent off and original price in one place",
		"A second discount taken off the reduced price, with the true combined percentage",
		"Sales tax added after the discount, rounded to the cent",
		"Reads prices typed as 1,299.50, $45 or 12,50",
		"Says so when the new price is higher than the old one",
	],
	howToUse: {
		name: "How to work out a sale price",
		steps: [
			{ name: "Choose the question", text: "Sale price, Percent off or Original price, in the tabs at the top." },
			{ name: "Type what you know", text: "For a sale price that is Original price and Discount (%)." },
			{ name: "Add what else applies", text: "Extra discount (%) is for a code on top of the sale. Sales tax (%) is for tax added at checkout." },
			{ name: "Read the result", text: "You pay is the final figure; the lines below it show the saving and the tax." },
		],
	},
	faqs: [
		{ question: "How do I calculate 30% off?", answer: "Multiply the price by 0.7. For 45.00 that is 31.50, a saving of 13.50." },
		{ question: "Is 20% off plus 20% off the same as 40% off?", answer: "No, it is 36%. The second 20% is taken from a price that is already lower: 100 becomes 80, then 64." },
		{ question: "How do I find the original price from a sale price?", answer: "Divide the sale price by one minus the discount. At 30% off, 63 divided by 0.7 gives 90. The Original price tab does this." },
		{ question: "What is the percentage if something drops from 50 to 35?", answer: "30%. The drop is 15, and 15 divided by the old price of 50 is 0.3." },
		{ question: "Is tax worked out before or after the discount?", answer: "After it, on this page. That is right for a shop's own sale. Manufacturer coupons can be an exception, depending on local rules." },
	],
	seoDescription: "Find the sale price, the percent off or the original price. Stack a second discount, add sales tax, and see why 25% plus 10% is only 32.5% off.",
};
