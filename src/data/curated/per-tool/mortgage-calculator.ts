import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A $300,000 home with $60,000 down and a 30-year loan at 6.5% costs $1,516.96 a month in principal and interest. Over the full term you repay $546,107, of which $306,107 is interest, so the borrowing costs more than the $240,000 you borrowed.

Property tax, home insurance, HOA fees and mortgage insurance are separate boxes, because they are real monthly costs but do not repay the loan. With $3,600 of tax and $1,500 of insurance a year, the same home comes to $1,941.96 a month.

## Where each payment goes

Interest is charged on what you still owe. In the first year of the example you pay $18,204 and only $2,683 of it reduces the loan. The two halves cross in year 20, when more of each payment goes to principal than to interest for the first time. After ten years of payments the balance is still $203,463. Scroll down to Balance year by year to see this for your own figures. It is the number that matters if you expect to sell or refinance before the end.

## Three changes worth testing

- The rate. At 5.5% the example payment is $1,362.69 and at 7.5% it is $1,678.11, a spread of $315 a month between two quotes.
- The term. Over 15 years the payment rises to $2,090.66 while total interest falls from $306,107 to $136,318.
- Overpaying. An extra $200 a month clears the 30-year loan in 21 years 10 months and saves $96,270. Check first that your lender applies extra money to principal and charges no early repayment fee.

## The arithmetic

Payment = L × r ÷ (1 − (1 + r)^−n), where L is the loan, r is the yearly rate divided by 12, and n is the number of monthly payments. To test it, we ran the loan in the sample forms of the US Consumer Financial Protection Bureau, $162,000 at 3.875% for 30 years. The calculator returns the same $761.78 the form prints.

## What to add yourself

Closing costs are paid up front and are not in any figure here. Mortgage insurance is not worked out for you either: in the US a lender usually asks for it on a conventional loan when the down payment is below 20%, so type the monthly amount from your quote. An adjustable rate will follow this schedule only until its first reset. Some countries also compound mortgage interest differently from the monthly method used here, which shifts the payment by a small amount.`,
	features: [
		"Monthly principal and interest, with tax, insurance, HOA and PMI added if you enter them",
		"Down payment shown as a percentage of the price while you type",
		"Yearly table of principal paid, interest paid and balance left",
		"Payoff time and interest saved from an extra monthly payment",
		"Terms from 1 to 50 years and rates from 0% to 30%",
		"Dollars, rupees, euros or pounds",
	],
	howToUse: {
		name: "How to work out a mortgage payment",
		steps: [
			{ name: "Describe the loan", text: "Fill in Home price, Down payment, Interest rate and Term." },
			{ name: "Add the other bills", text: "Under Other costs, enter yearly property tax and home insurance, and any monthly HOA fee or PMI. Skip these to see the loan payment alone." },
			{ name: "Try an overpayment", text: "Put an amount in Extra payment a month to see how much sooner the loan ends." },
			{ name: "Check the balance", text: "Find the year you might move in the table and read Balance left." },
		],
	},
	faqs: [
		{ question: "What is the monthly payment on a $240,000 mortgage?", answer: "At 6.5% it is $1,516.96 over 30 years or $2,090.66 over 15 years, before tax and insurance." },
		{ question: "Does the payment include property tax and insurance?", answer: "Only if you type them in. Both are entered per year, divided by 12 and added to the monthly figure." },
		{ question: "Why is so little of my early payment going to the loan?", answer: "Interest is worked out on the whole outstanding balance, which is largest at the start. As the balance falls, the interest part shrinks and the rest of the fixed payment goes to principal." },
		{ question: "Is a 15-year mortgage better than a 30-year one?", answer: "It costs far less in total, but the payment is higher every month: $573.70 more in our example. A 30-year loan with regular extra payments gets some of the saving and leaves you free to stop." },
		{ question: "When do I need PMI?", answer: "US lenders typically require private mortgage insurance on conventional loans with less than 20% down. The price depends on your credit and the lender, so use the figure in your loan estimate." },
		{ question: "Can I use the interest rate or should I use the APR?", answer: "Use the interest rate for the monthly payment. The APR also spreads certain fees over the loan and is meant for comparing offers." },
	],
	seoDescription: "Work out a monthly mortgage payment with tax, insurance and HOA, see the balance for every year, and test how much an extra payment saves in interest.",
};
