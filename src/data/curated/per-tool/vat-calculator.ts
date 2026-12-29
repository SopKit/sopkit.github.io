import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `To add 20% VAT, multiply the net price by 1.2: £100 becomes £120. To take it out, divide the gross price by 1.2: £100 including VAT is £83.33 net and £16.67 VAT. The two tabs do one each, at any rate you type.

## The mistake that costs money

Taking 20% off a VAT-inclusive price is wrong. 20% of £120 is £24, but the VAT inside £120 is £20. The tax was worked out on the smaller net price, so it is a smaller share of the total. At the UK standard rate it is exactly one sixth of the gross, and at 5% it is one twenty-first. HMRC calls these the VAT fractions. For any rate, the fraction is rate ÷ (100 + rate).

## UK rates

- 20% is the standard rate and covers most goods and services.
- 5% is the reduced rate, for example for home energy and children's car seats.
- 0% applies to most food and to children's clothes.

Zero-rated is not the same as exempt. A zero-rated sale is still a taxable sale at 0%, and counts towards turnover for VAT registration. An exempt one does not. GOV.UK keeps the list of what falls where, and that is the place to check before you price a product.

## Other countries and taxes

GST and sales tax use the same arithmetic. Type the rate and change the currency. For Indian invoices the GST calculator is a better fit, since it splits the tax into CGST and SGST or IGST. US sales tax is normally added at the till, so Add VAT is the tab to use.

## Rounding on invoices

Results are rounded to the nearest penny, once, on the amount you enter. An invoice with many lines can come out a penny or two different, depending on whether tax is rounded per line or on the total. Pick one method and keep to it. Whatever you enter, net plus VAT equals the gross figure shown: £59.99 splits into £49.99 and £10.00.`,
	features: [
		"Adds VAT to a net price or removes it from a gross price",
		"Buttons for the UK 20% and 5% rates, and any other rate by hand",
		"Net, VAT and gross that always add up to the penny",
		"Copies all three lines for an invoice or email",
		"Works for GST and sales tax in pounds, euros, dollars or rupees",
	],
	howToUse: {
		name: "How to add or remove VAT",
		steps: [
			{ name: "Pick a tab", text: "Add VAT if your price has no tax in it. Remove VAT if it does." },
			{ name: "Type the price", text: "The box is called Net price or Gross price to match the tab." },
			{ name: "Set the rate", text: "Press 20% standard or 5% reduced, or type another VAT rate." },
			{ name: "Use the figures", text: "Read Net, VAT and Gross, or press Copy result." },
		],
	},
	faqs: [
		{ question: "How do I take 20% VAT off a price?", answer: "Divide by 1.2. £250 including VAT is £208.33 plus £41.67 VAT." },
		{ question: "What is the VAT on £100?", answer: "£20 if £100 is the price before VAT, or £16.67 if VAT is already in it." },
		{ question: "What is the formula for reverse VAT?", answer: "Net = gross ÷ (1 + rate ÷ 100). The VAT is the gross minus that result." },
		{ question: "Can I use it for sales tax or GST?", answer: "Yes. Only the name differs. Enter your local rate, and make sure you know whether the price already includes the tax." },
		{ question: "Why is the VAT a penny different on my invoice?", answer: "Your software probably rounded each line and then added them up. Here the tax is rounded once, on the whole amount." },
	],
	seoDescription: "Add VAT to a net price or remove it from a gross price at 20%, 5% or any rate. Shows net, VAT and gross to the penny. Also works for GST and sales tax.",
};
