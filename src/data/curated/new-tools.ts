import type { ManualToolContent } from "../tool-manual-content";

// Hand-written page content for tools added in the 2026-11-15 growth pass.
export const NEW_TOOLS_CONTENT: Record<string, ManualToolContent> = {

	"step-up-sip-calculator": {
		whatItIs: `A step-up SIP raises the monthly instalment once a year, usually in line with a pay rise. This calculator projects that kind of plan and sets it beside a flat SIP that keeps the starting amount, so you can see what the yearly increase is worth.

## How the projection works

The calculator uses the same convention as SopKit's SIP calculator, so the two give matching answers when the step-up is zero:

- Each instalment is invested at the start of the month.
- Growth is applied monthly at the expected annual return divided by 12. A 12% expected return becomes 1% a month.
- After every 12 instalments, the monthly amount rises by the step-up percentage. With 10%, ₹10,000 becomes ₹11,000 in year 2 and ₹12,100 in year 3.

The value is the sum of each instalment grown for the months left until the end of the period.

## Worked example

Start at ₹10,000 a month, step up 10% a year, expect 12% a year, and invest for 10 years (the page's default values).

- Total invested: about ₹19,12,491. The monthly amount reaches about ₹23,579 in year 10.
- Projected value: about ₹33,74,326, so the estimated gain is about ₹14,61,835.
- A flat ₹10,000 SIP over the same 10 years invests ₹12,00,000 and grows to about ₹23,23,391.

The step-up plan ends about ₹10.5 lakh higher, but most of that difference is extra money you put in, not extra return. Compare the gains rather than the final values to see the effect of compounding alone.

## Choosing a step-up rate

- A rate close to your expected salary increase keeps the SIP at a steady share of income.
- A high step-up over a long period produces large instalments in later years. Check the Monthly SIP column in the year-by-year table to see whether the final amount is realistic for you.
- A 0% step-up turns this into an ordinary SIP calculator.

## Limits of the model

- The return is constant every month. Equity funds do not behave like that; a run of bad years near the end changes the outcome far more than the same years at the start.
- Expense ratios are assumed to be already reflected in the return you enter. Exit loads and capital-gains tax are not deducted.
- Inputs are capped at 50 years, a 50% return and a 100% step-up to keep results meaningful.

Nothing here is investment advice, and past returns do not predict future ones. For a fixed-rate alternative, the PPF calculator projects a government-backed account, and the CAGR calculator turns a fund's start and end values into an annual rate you can use as an input here.`,
		features: [
			"Raises the monthly instalment by a set percentage after every 12 months",
			"Start-of-month investing with a monthly rate of annual return ÷ 12",
			"Matches the standard SIP formula exactly when step-up is 0%",
			"Shows invested amount, estimated gains and final value",
			"Compares the result with a flat SIP of the starting amount",
			"Year-by-year table of monthly SIP, invested to date and value",
		],
		howToUse: {
			name: "How to project a step-up SIP",
			steps: [
				{ name: "Enter the starting amount", text: "Type the first year's monthly instalment in Starting monthly SIP." },
				{ name: "Set the yearly step-up", text: "Type the percentage the instalment should rise by each year, for example 10." },
				{ name: "Enter the expected return", text: "Type an annual return you consider realistic for the fund, such as 12." },
				{ name: "Choose the period", text: "Type how many years you plan to invest, from 1 to 50." },
				{ name: "Compare the plans", text: "Read Invested, Gains and Final value, then compare them with the flat SIP line and the yearly table." },
			],
		},
		faqs: [
			{ question: "What is a step-up SIP?", answer: "A SIP whose monthly amount increases once a year by a fixed percentage or amount. Many fund houses call it a top-up SIP." },
			{ question: "How much will ₹10,000 a month with a 10% step-up become in 10 years?", answer: "At an assumed 12% a year, about ₹33.7 lakh on about ₹19.1 lakh invested. A flat ₹10,000 SIP would reach about ₹23.2 lakh on ₹12 lakh invested." },
			{ question: "Why does this differ from other step-up SIP calculators?", answer: "Calculators differ in whether instalments are counted at the start or end of the month and how the annual rate is converted to monthly. This page uses start-of-month and annual rate ÷ 12." },
			{ question: "Does the calculator include tax?", answer: "No. Capital-gains tax, exit loads and stamp duty are not deducted from the projected value." },
			{ question: "Is a step-up SIP better than a flat SIP?", answer: "It builds a larger corpus mainly because you invest more. If your income rises, it keeps the SIP in proportion; whether it suits you depends on your budget, not the calculator." },
		],
		seoDescription: "Project a SIP that rises every year by a set percentage, see invested amount, gains and final value, and compare it with a flat SIP of the same start.",
	},

	"cagr-calculator": {
		whatItIs: `Compound annual growth rate turns a start value and an end value into one yearly rate: the rate that, applied every year, would take you from the first number to the second. It is the standard way to compare a fund, a stock, a property or a business metric across different time spans.

The formula is CAGR = (end value ÷ start value)^(1 ÷ years) − 1.

## Two modes

- Find CAGR: enter a starting value, an ending value and the period. The result shows the CAGR and the total percentage change.
- Future value at a CAGR: enter a starting value, a yearly growth rate and the period. The result shows the projected value and the growth multiple.

The period can be typed as a number of years, including fractions such as 2.5, or worked out from a start date and an end date. Dates are converted with 365.25-day years, and the hint under the end date shows the period it used.

## Worked examples

- An investment of ₹1,00,000 that is worth ₹2,50,000 after 5 years has a CAGR of about 20.11%. The total change is 150%, but spread over five years of compounding it is 20.11% a year, not 30%.
- Using the default dates, 1 April 2021 to 1 April 2026, the period is 4.9993 years (1,826 days), so the rate is almost the same as typing 5.
- A holding that falls from ₹50,000 to ₹40,000 over 3 years has a CAGR of about −7.17% a year.
- In the second mode, ₹1,00,000 growing at 12% a year for 10 years reaches about ₹3,10,585, a 3.11x multiple. The rule of 72 gives a quick check: at 12%, money roughly doubles in 6 years.

## Inputs the calculator rejects

- A starting value of zero or below. Growth from nothing has no defined rate.
- A negative ending value.
- A period of zero, or an end date that is not after the start date.

Each case shows a plain message instead of a misleading number. An ending value of zero is allowed and gives −100%.

## When CAGR is the wrong measure

CAGR only looks at the two end points. It ignores what happened in between: a fund that rose 40% and then fell 20% shows the same CAGR as one that grew smoothly. It also assumes no money was added or taken out. If you invested through a SIP or made several purchases, use XIRR, which accounts for the date of each cash flow. And a CAGR over a short window, such as one strong year, says little about what to expect next.

The calculator runs in your browser and keeps nothing. You can take a CAGR from here as the expected-return input in the SIP or step-up SIP calculators, or compare it with the inflation calculator to see whether growth beat rising prices.`,
		features: [
			"Find CAGR from start value, end value and period",
			"Second mode projects a future value at a chosen CAGR",
			"Period by number of years (fractions allowed) or by start and end dates",
			"Dates converted with 365.25-day years, with the period shown",
			"Clear errors for a zero or negative start, a negative end or a zero period",
			"Shows total change or growth multiple alongside the main result",
		],
		howToUse: {
			name: "How to calculate CAGR",
			steps: [
				{ name: "Pick a mode", text: "Choose Find CAGR, or Future value at a CAGR to project forward." },
				{ name: "Choose how to enter the period", text: "Select Number of years or Start and end dates." },
				{ name: "Enter the values", text: "Type the starting value and either the ending value or the growth rate." },
				{ name: "Enter the period", text: "Type the years, or pick the start and end dates." },
				{ name: "Read the result", text: "See the CAGR and total change, or the future value and growth multiple, in the Result panel." },
			],
		},
		faqs: [
			{ question: "What is the CAGR formula?", answer: "CAGR = (ending value ÷ starting value)^(1 ÷ number of years) − 1. Multiply by 100 for a percentage." },
			{ question: "What is the CAGR of ₹1 lakh growing to ₹2.5 lakh in 5 years?", answer: "About 20.11% a year. The total gain is 150%, but compounding means the yearly rate is lower than 150 ÷ 5." },
			{ question: "Can CAGR be negative?", answer: "Yes. If the ending value is below the starting value, CAGR is negative. ₹50,000 falling to ₹40,000 over 3 years is about −7.17% a year." },
			{ question: "What is the difference between CAGR and XIRR?", answer: "CAGR uses only a start and an end value with no cash flows in between. XIRR handles multiple investments and withdrawals on different dates, such as a SIP." },
			{ question: "Why can't I use a starting value of zero?", answer: "The formula divides by the starting value, and growth from zero has no defined rate, so the calculator asks for a value above zero." },
		],
		seoDescription: "Calculate CAGR from start and end values over years or between two dates, or project a future value at a given CAGR, with worked examples and limits.",
	},
};
