import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A $250,000 property let at $1,800 a month has a gross yield of 8.64%: a year's rent, $21,600, over the price. Take off $3,600 of running costs and the net yield is 7.20%. Adverts nearly always quote the first number. You live on the second.

## What eats the difference

Empty weeks and buying costs are the two items most often left out. Add $10,000 for legal fees and repairs before letting, and three weeks a year without a tenant, and the same property nets 6.44%. Nothing about the building changed.

Running costs should include property tax or council charges, insurance, repairs, a managing agent and any HOA or service charge. For repairs, a yearly average is more honest than last year's bill, because a boiler or roof comes along eventually.

## With a loan, look at cash

Borrowing changes the question from "what does the property earn?" to "what does my own money earn?". Cash-on-cash return is what remains each year after costs and loan payments, divided by the cash you put in.

Suppose you borrow $187,500 of that purchase at 6.5% over 30 years. Loan payments come to $14,222 a year, which leaves $2,532 on $72,500 of your own money, or 3.49%. That is lower than the 6.44% you would earn buying outright, because the yearly payments, about 7.6% of the loan, are more than the property yields. Raise the rate to 7.5% and the return falls to 1.41%. When the yield is above that payment percentage, borrowing works the other way and lifts your return.

A negative figure means you would top up the loan from your salary each month. Some buyers accept that because they expect the price to rise. This calculator does not count on it.

## Comparing two properties

Use net yield to compare buildings, since it ignores how each is paid for. Use cash-on-cash to compare ways of paying for one building. Keep the assumptions the same on both sides, above all empty weeks and repairs, or the more hopeful guess will win.

A high yield can be a warning. Cheap areas often show 10% or more on paper, along with longer gaps between tenants and more repairs.

## Outside the calculation

Income tax, capital gains tax and selling costs depend on you and your country. Part of each loan payment pays down the debt, which builds ownership but does not reach your pocket, so it counts here as money out. Cap rate, a term used in the US, equals net yield when buying costs are left empty.`,
	features: [
		"Gross and net rental yield",
		"Empty weeks and buying costs included in the net figure",
		"Yearly cash flow after loan payments",
		"Cash-on-cash return on the money you put in",
		"Warning with the yearly shortfall when rent does not cover the costs",
		"Dollars, pounds, euros or rupees",
	],
	howToUse: {
		name: "How to work out the return on a rental property",
		steps: [
			{ name: "Enter what you pay", text: "Fill in Purchase price and Buying costs, with any repairs needed before letting." },
			{ name: "Enter the rent", text: "Type Monthly rent and a realistic number of Empty weeks a year." },
			{ name: "Add running costs", text: "Total a year of tax, insurance, repairs, fees and management under Running costs a year." },
			{ name: "Include the loan", text: "Put Loan amount, Loan rate and Loan years in to see cash flow and cash-on-cash return." },
		],
	},
	faqs: [
		{ question: "What is a good rental yield?", answer: "It depends on local prices and on what else your money could earn. A useful test is whether the rent still covers the loan and running costs in a year with several empty weeks." },
		{ question: "What is the difference between ROI and rental yield?", answer: "Yield compares yearly rent with the property's cost. ROI is broader and can include a loan, a rise in price and selling costs. This page covers yearly income, with or without a loan." },
		{ question: "Is cap rate the same as net yield?", answer: "Nearly. Cap rate divides net income by the price or value alone. Net yield here divides by price plus buying costs." },
		{ question: "Does the calculator include appreciation?", answer: "No. Future prices are a guess, so the result shows only what the rent brings in." },
		{ question: "How many empty weeks should I allow?", answer: "Ask a local agent how long homes like yours take to let. One month between tenants who each stay two years is about two weeks a year." },
	],
	seoDescription: "Gross yield, net yield and cash-on-cash return for a rental property, with buying costs, empty weeks and a loan. Tax and price growth are left out.",
};
