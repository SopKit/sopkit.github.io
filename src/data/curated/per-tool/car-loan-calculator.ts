import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Borrow $27,000 for a car at 8% APR over 60 months and you pay $547.46 a month. The interest adds up to $5,848, so the $30,000 car with $3,000 down really costs $35,848 before fuel, insurance and repairs.

## Longer terms look cheaper than they are

Dealers often negotiate on the monthly figure, because stretching the term lowers it without lowering the price. This is the same $27,000 at 8%:

- 36 months: $846.08 a month, $3,459 interest
- 60 months: $547.46 a month, $5,848 interest
- 84 months: $420.83 a month, $8,350 interest

Going from five years to seven saves $126.63 a month and costs $2,502 more. The table under the result does this for your loan and highlights your own term. Settle the price of the car first, then the rate, and choose the term last.

## Trade-ins, including one you still owe money on

A trade-in counts like cash. If the old car still has a loan, enter the balance in Still owed on the trade-in, and only the difference is used. Suppose the dealer offers $5,000 and you owe $11,000. The missing $6,000 is added to the new loan, which becomes $33,000 in the example and costs $669.12 a month. The page warns you when this happens. It means you start out owing more than the new car is worth.

Sales tax, title and registration go in Tax and fees added, but only if you plan to borrow for them. Paid in cash, they do not affect the loan. Tax rules for trade-ins differ between US states, so take the tax figure from the dealer's worksheet and not from a flat percentage of the price.

## APR, and why your quote may differ by a few cents

The monthly rate is the APR divided by 12, and every payment is equal. Some lenders count interest by the day, so a first payment that falls 45 days after signing carries extra interest. Rounding each payment to a cent moves the last one slightly. A gap of several dollars a month is not rounding: look for an added warranty, insurance or a document fee in the amount financed.

An interest-free offer works too. Type 0 as the APR and the loan is simply divided by the number of months. If a cash rebate is on offer instead, run both: subtract the rebate from the price at the normal APR, and compare All loan payments.`,
	features: [
		"Monthly payment, amount financed, total interest and the sum of all payments",
		"Trade-in value with any balance still owed on the old car",
		"Tax and fees that you roll into the loan",
		"Side-by-side payments for 24, 36, 48, 60, 72 and 84 months plus your own term",
		"0% offers and any term up to 120 months",
	],
	howToUse: {
		name: "How to calculate a car payment",
		steps: [
			{ name: "Enter the deal", text: "Type Car price and Down payment. Add Tax and fees only if they go into the loan." },
			{ name: "Add your old car", text: "Put the dealer's offer in Trade-in value, and any loan balance in Still owed on the trade-in." },
			{ name: "Set the loan", text: "Fill in APR and Term (months), then read the Monthly payment." },
			{ name: "Compare terms", text: "Look at Same loan over other terms and weigh the lower payment against the extra interest." },
		],
	},
	faqs: [
		{ question: "How much is a $30,000 car loan per month?", answer: "With nothing down at 8% APR, $608.29 over 60 months or $526.00 over 72 months. Your APR depends mostly on your credit score and whether the car is new." },
		{ question: "Is a 72 or 84 month car loan a bad idea?", answer: "It lowers the payment but you pay more interest, and for the first years the car can be worth less than the loan. If only a long term makes the payment fit, a cheaper car is the safer answer." },
		{ question: "How does negative equity affect a new car loan?", answer: "Whatever you owe beyond the trade-in value is added to the new loan, and you pay interest on it again for the whole new term." },
		{ question: "Can I use this for a car loan EMI in India?", answer: "Yes. Choose Indian rupee under Currency and enter the bank's reducing-balance rate as the APR. Flat rates quoted by some dealers will give a wrong answer, because they charge interest on the full amount throughout." },
		{ question: "Should I take 0% finance or the cash rebate?", answer: "Work out both. The better one is whichever leaves the smaller All loan payments figure for the same term and down payment." },
	],
	seoDescription: "Car payment from price, down payment, trade-in, fees and APR. Compare 24 to 84 month terms and include money still owed on your old car.",
};
