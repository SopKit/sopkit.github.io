import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `An SWP calculator shows how long an investment lasts when you take money out of it at regular intervals. Take ₹50,00,000 growing at 8% a year, with ₹30,000 withdrawn at the start of every month: all 240 payments over 20 years are met, you withdraw ₹72,00,000 in total, and ₹61,24,985 is still there at the end.

SWP stands for systematic withdrawal plan. The fund house sells enough units on each date to pay you a set amount, and the units you keep stay invested. The calculator works with rupee amounts and an assumed return, not with the units or NAV of a particular fund.

## Why the closing balance can mislead you

₹61,24,985 looks as if the corpus grew. At 5% inflation it buys what ₹23,08,442 buys today, less than half of what you started with. The payment shrinks as well: in year 20, ₹30,000 buys what ₹11,872 buys now. The Today's money tab above the result restates the totals, the chart and the yearly table in present prices.

To protect your income you would raise the withdrawal every year. Set Raise withdrawal by to 5% and the same plan fails: the money runs out in month 218, which is the second month of year 19, and the last payment is ₹18,442 instead of ₹72,199. Under Largest withdrawal each month, the calculator then gives ₹27,828 as the starting amount that would last all 20 years with that increase.

## Turning a yearly return into a monthly one

Two calculators given the same numbers can disagree, and this step is one reason.

- Effective annual: 8% a year becomes 0.6434% a month, which compounds back to exactly 8%. A fund's CAGR is a yearly growth rate of this kind, so it is the default here.
- Yearly return ÷ 12: 8% becomes 0.6667% a month, which compounds to 8.30% a year. The example plan then ends with ₹68,45,597, over ₹7 lakh more from the same inputs.

If another site shows a higher final value than this one, switch the method and compare again.

## How each month is worked out

With Start of each month, the withdrawal comes out first and the remaining balance then grows for the month. With End of each month, the balance grows first. Quarterly and yearly plans still grow monthly and only pay out less often. A yearly increase applies after every 12 months.

The largest withdrawal comes from discounting every planned payment back to the first day. It is the amount at which those discounted payments add up to your corpus. A second figure shows how much you could take and still finish with the corpus you started with: ₹31,964 a month in the example.

## A fall in the first years does the most damage

No fund returns 8% every single year. The table named If returns turn out different repeats your plan at four constant returns, then with one 20% fall. If that fall comes in year 1, the example ends with ₹3,23,582. If the same fall comes in year 20, it ends with ₹44,95,441. The yearly returns are identical; only the order changed. Withdrawals made after an early fall take a bigger share of a smaller balance.

## Tax on SWP payments

The calculator does not deduct tax. Each payment is a sale of units, so the taxable part is the gain on the units sold, not the whole payment. For equity-oriented funds where securities transaction tax is paid on the sale, the Income-tax Act, 2025, in force from 1 April 2026, sets these rates before cess and any surcharge:

- Units held for 12 months or less: 20% on the gain (section 196).
- Units held for longer: 12.5% on the part of your long-term gains above ₹1,25,000 (section 198). Gains on listed shares and other equity-oriented funds count towards the same limit.

Debt and other funds follow different rules. Ask a tax adviser before you set a withdrawal that depends on the after-tax amount.

## What the figures leave out

- Exit load, which many schemes charge on units sold soon after purchase.
- Changes in return from month to month. Apart from the 20% fall rows, every month grows at the same rate.
- Any money you add later, and part years: the period is in whole years, up to 60.

Treat the return you type as an assumption. Try a figure 2 to 4 points lower before you rely on a plan.`,
	features: [
		"Names the month in which the money runs out and the size of the last payment",
		"Works out the largest withdrawal that lasts the period, and the largest that also leaves your corpus whole",
		"Monthly, quarterly or yearly withdrawals, at the start or end of each period, with an optional yearly increase",
		"Lets you choose between an effective annual rate and yearly return ÷ 12, and shows what the other method gives",
		"Restates totals, chart and yearly table in today's money at your inflation rate",
		"Compares four constant returns with a 20% fall in the first year and in the last year",
		"Downloads the yearly table or the month-by-month schedule as CSV",
	],
	howToUse: {
		name: "How to plan a systematic withdrawal",
		steps: [
			{ name: "Enter the corpus and withdrawal", text: "Fill in Starting corpus and Withdrawal each month. You can type 50,00,000 or 50 lakh. Use Withdraw every to switch to quarterly or yearly payments." },
			{ name: "Set the return and period", text: "Type the Expected return, the Period in years and, if you want your income to rise, a figure in Raise withdrawal by." },
			{ name: "Check the assumptions", text: "In the Assumptions panel set Inflation, choose Withdraw at the start or end, and leave How the yearly return becomes monthly on Effective annual unless you are matching another calculator." },
			{ name: "Read the result", text: "See whether the money lasts, then open the Today's money tab. Press the button that starts with Use to try the largest withdrawal that lasts." },
			{ name: "Test it and save it", text: "Look at If returns turn out different for weaker markets, then use Download yearly CSV or Download monthly CSV to keep the figures." },
		],
	},
	faqs: [
		{ question: "How long will ₹50 lakh last if I withdraw ₹40,000 a month?", answer: "At a constant 8% a year it lasts 20 years with about ₹3.98 lakh left, because the most it can pay for 20 years is ₹40,695 a month. At a lower return it runs out sooner, so check the table of different returns." },
		{ question: "Why does another SWP calculator show a different final value?", answer: "It may divide the yearly return by 12, or take the withdrawal at the end of the month. Change those two settings in the Assumptions panel and the figures should come close." },
		{ question: "Is SWP income tax-free?", answer: "No. Each payment sells units, and the gain on those units is taxed as a capital gain. The part of the payment that is your own invested money is not a gain, and this calculator does not deduct any tax." },
		{ question: "How much can I withdraw without reducing my corpus?", answer: "Look at the second figure under Largest withdrawal. For ₹50 lakh at 8% over 20 years it is ₹31,964 a month, but the corpus then keeps its rupee value, not its buying power. The Today's money tab shows the lower amount that keeps its buying power." },
		{ question: "What happens when the balance cannot cover a withdrawal?", answer: "The calculator pays out whatever is left as a smaller last payment and stops. It tells you the month, how many payments were made and how much the last one was." },
		{ question: "Should I choose the start or the end of the month?", answer: "Choose the start if you need the first payment on day one. Choose the end if the first payment comes a month after you invest; the money then grows slightly longer and the final value is a little higher." },
	],
	seoDescription: "SWP calculator that shows the month your money runs out, the largest withdrawal that lasts, values after inflation and a yearly table you can download.",
};
