import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Sales tax of 8.25% on a $100 purchase is $8.25, so you pay $108.25. The first tab adds tax to a price. The second takes it out of a total you have already paid. The third finds the rate when a receipt shows only the tax and the total.

## You need the combined rate

In the United States there is seldom one rate for a whole state. The state sets a base, and the county, the city and sometimes a transit district add their own. Texas charges 6.25%, and local governments may add up to 2%, which is how so many Texas receipts come to 8.25%. Add all the parts together before you type the rate.

This page has no list of local rates, because they change several times a year and can differ between two sides of a street. Your state's revenue department has a lookup by address. Alaska, Delaware, Montana, New Hampshire and Oregon have no statewide sales tax, though some places in Alaska charge a local one.

For an online order the rate is normally that of the delivery address, not of the shop.

## Taking the tax out again

You have a total of $108.25 for an expense claim and need the price without tax. Divide by 1.0825 and you are back at $100. If you take 8.25% off the total you get $99.32, which is wrong, because the tax was a share of the price and not of the total.

## Reading the rate from a receipt

Divide the tax by the price before tax. $8.25 on $100 is 8.25%. Two things can blur the result:

- Rounding. Tax is charged in whole cents, so on a $1.00 item 8.25% becomes 8 cents, and the receipt seems to say 8%. Use a larger receipt for a better answer.
- Untaxed items. Many states exempt groceries or prescription medicine. If part of the basket was not taxed, the rate comes out too low.

## Rounding to the cent

$19.99 at 8.25% is $1.649, charged as $1.65, for a total of $21.64. The calculator rounds once, on the amount you enter. A shop that rounds each item separately may be a cent or two away from it.

VAT and GST in other countries are different in one way that matters here: shelf prices usually include them already. For those, start with the second tab.`,
	features: [
		"Total with tax from a price and a rate",
		"Price before tax from a total you paid",
		"Tax rate from the figures on a receipt",
		"Rounded to the cent, the way a till does it",
		"Decimal rates such as 8.875%",
		"Copies price, tax and total together",
	],
	howToUse: {
		name: "How to work out sales tax",
		steps: [
			{ name: "Choose a tab", text: "Add tax, Take tax out, or Find the rate." },
			{ name: "Enter the amount", text: "Price before tax for the first tab, Total paid for the other two." },
			{ name: "Enter the rate or the tax", text: "Type the Sales tax rate for your address. In the third tab type the Tax on the receipt." },
			{ name: "Read the result", text: "Price, tax and total are listed line by line under the main figure." },
		],
	},
	faqs: [
		{ question: "How do I calculate sales tax by hand?", answer: "Multiply the price by the rate and divide by 100. For $45 at 7% that is 45 × 7 ÷ 100 = $3.15, so the total is $48.15." },
		{ question: "Does it know the rate in my state?", answer: "No. You type the rate. Look it up by address on the website of your state's tax or revenue department." },
		{ question: "Is sales tax charged on shipping?", answer: "In some states yes, in others not, and it may depend on whether shipping is listed separately. If it is taxed where you are, add it to the price first." },
		{ question: "How do I get the price before tax?", answer: "Divide the total by 1 plus the rate. $54 at 8% was 54 ÷ 1.08 = $50." },
		{ question: "Can I use it for a tip?", answer: "You can, since a tip is also a percentage added to a price. Most people work out the tip on the amount before tax." },
	],
	seoDescription: "Add sales tax to a price, take it out of a total, or find the rate from a receipt. Works with any combined state and local rate, rounded to the cent.",
};
