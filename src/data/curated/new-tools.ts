import type { ManualToolContent } from "../tool-manual-content";

// Hand-written page content for tools added in the 2026-11-15 growth pass.
export const NEW_TOOLS_CONTENT: Record<string, ManualToolContent> = {
	"hra-exemption-calculator": {
		whatItIs: `House rent allowance is fully taxable unless you claim the exemption, and the exempt part is not simply the rent you pay. This calculator applies the rule your employer's payroll uses: the exemption is the smallest of three amounts, and whatever HRA is left over is added to your taxable salary. Enter the figures monthly or annually; the result is always shown for the full year.

## The three limits

- The HRA you actually received from your employer.
- The rent you paid minus 10% of your salary.
- 50% of salary if you rent in a city on the higher list, otherwise 40%.

"Salary" here is narrower than your CTC. It is basic pay plus dearness allowance that counts for retirement benefits, plus commission fixed as a percentage of turnover. Special allowance, bonus and other components are left out, which is why the calculator asks for these three fields only.

## Which cities get 50%

For FY 2025-26 the 50% limit applies to Delhi, Mumbai, Kolkata and Chennai. From FY 2026-27, Rule 279 of the Income-tax Rules 2026 adds Bengaluru, Hyderabad, Pune and Ahmedabad. Pick the financial year in the first dropdown and the city in the second; every other city uses 40%. Because the expanded list is new, check that your employer's payroll system has applied it before you rely on the higher figure.

## Worked example 1: the city limit decides

A Bengaluru employee has basic pay of ₹50,000 a month, no DA or commission, HRA of ₹25,000 and rent of ₹30,000. Annually that is salary ₹6,00,000, HRA ₹3,00,000 and rent ₹3,60,000.

- Actual HRA: ₹3,00,000.
- Rent minus 10% of salary: ₹3,60,000 − ₹60,000 = ₹3,00,000.
- City limit for FY 2025-26 (40%): ₹2,40,000. For FY 2026-27 (50%): ₹3,00,000.

In FY 2025-26 the 40% limit is the lowest, so ₹2,40,000 is exempt and ₹60,000 is taxable. In FY 2026-27 all three limits are ₹3,00,000, so the whole HRA is exempt. These are the default values on the page; switch the financial year to watch the change.

## Worked example 2: rent is too low

A Delhi employee earns basic ₹40,000 a month, receives HRA of ₹16,000 and pays rent of ₹12,000. Annual salary is ₹4,80,000 and rent ₹1,44,000. Rent minus 10% of salary is ₹1,44,000 − ₹48,000 = ₹96,000, which is lower than both the HRA received (₹1,92,000) and 50% of salary (₹2,40,000). Only ₹96,000 is exempt. Paying higher rent would raise the exemption; a higher HRA would not.

If your rent is 10% of salary or less, the second limit is zero and nothing is exempt. The calculator says so under the limits.

## What this calculator does not cover

- The new tax regime, which allows no HRA exemption at all. If you have opted for it, the taxable HRA is the full amount received.
- Months where rent or salary changed. Work those out separately and add them, or enter the annual totals.
- Self-employed people who receive no HRA; their rent deduction is a different provision with its own cap.
- Proof. Employers usually ask for rent receipts, and the landlord's PAN once annual rent exceeds ₹1,00,000.

The arithmetic runs in your browser and nothing is stored. It is an estimate for planning your tax declaration, not tax advice. For the rest of your tax picture, the income tax calculator compares regimes, and the salary calculator estimates take-home pay.`,
		features: [
			"Applies the least-of-three rule and marks which limit sets the exemption",
			"Financial-year switch between FY 2025-26 and FY 2026-27 city lists",
			"City dropdown with the eight 50% cities and an 'Any other city' option at 40%",
			"Enter figures monthly or annually; results are always annual",
			"Separate fields for basic pay, retirement-linked DA and turnover commission",
			"Shows exempt and taxable HRA together, with a note when rent is too low",
		],
		howToUse: {
			name: "How to calculate your HRA exemption",
			steps: [
				{ name: "Choose the period", text: "Pick Monthly amounts or Annual amounts at the top, depending on how your payslip shows the figures." },
				{ name: "Set the year and city", text: "Select the financial year and the city where you rent. The 50% or 40% limit follows from both." },
				{ name: "Enter salary components", text: "Type basic salary, dearness allowance that counts for retirement benefits, and any commission fixed on turnover." },
				{ name: "Enter HRA and rent", text: "Type the HRA your employer pays and the rent you pay for the same period." },
				{ name: "Read the result", text: "Check Exempt HRA and Taxable HRA, and see which of the three limits is marked as the one that applies." },
			],
		},
		faqs: [
			{ question: "Can I claim HRA exemption under the new tax regime?", answer: "No. The HRA exemption is available only under the old regime. Under the new regime the full HRA you receive is taxable." },
			{ question: "Is Bengaluru a metro for HRA?", answer: "From FY 2026-27, yes: Rule 279 of the Income-tax Rules 2026 adds Bengaluru, Hyderabad, Pune and Ahmedabad to the 50% list. For FY 2025-26 and earlier those cities use 40%." },
			{ question: "Does salary include special allowance for HRA?", answer: "No. For this calculation salary is basic pay plus dearness allowance that forms part of retirement benefits, plus commission fixed as a percentage of turnover." },
			{ question: "Why is my HRA exemption zero?", answer: "If the rent you pay is 10% of your salary or less, the 'rent minus 10% of salary' limit is zero, and the exemption is the lowest of the three limits." },
			{ question: "Do I need my landlord's PAN?", answer: "Employers generally ask for the landlord's PAN when annual rent is above ₹1,00,000, along with rent receipts. The calculator does not check documents." },
		],
		seoDescription: "Find your tax-exempt HRA under the old regime with the least-of-three rule, the FY 2026-27 eight-city 50% list, and worked examples from real salaries.",
	},

	"ppf-calculator": {
		whatItIs: `A Public Provident Fund account earns a government-set rate, compounds once a year and pays out tax-free. This calculator projects the balance from a yearly deposit and the interest rate, year by year, for the 15-year term and up to three optional 5-year extensions.

## The assumption that matters most

PPF interest is worked out every month on the lowest balance between the 5th and the last day of the month, then credited once at the end of the financial year. Money deposited on 6 April misses April's interest. The calculator assumes the whole year's deposit goes in on or before 5 April, so it earns all twelve months. That gives each year's closing balance as:

balance this year = (balance last year + deposit) × (1 + rate)

If you deposit later in the year or in instalments, your real maturity value will be lower than the figure shown.

## Limits built into the form

- Yearly deposit: at least ₹500 and at most ₹1,50,000 per financial year. Amounts outside that band show an error, because PPF pays no interest on excess deposits.
- Interest rate: defaults to 7.1%, the rate notified for October to December 2026. The government resets it every quarter, so you can type any rate from 0% to 20% to test scenarios.
- Tenure: 15 years, or 20, 25 or 30 years with extension blocks. A switch controls whether you keep depositing during the extension.

## Worked examples

- Maximum deposit: ₹1,50,000 a year at 7.1% for 15 years gives a maturity value of about ₹40,68,209. You put in ₹22,50,000 and earn about ₹18,18,209 of interest.
- Extended with deposits: carry on for one more 5-year block, depositing ₹1,50,000 each year, and the balance after 20 years is about ₹66,58,288 on ₹30,00,000 invested.
- Extended without deposits: stop depositing after year 15 and leave the money in, and it grows to about ₹57,32,587 after 20 years.
- Small saver: ₹12,000 a year for 15 years at 7.1% grows to about ₹3,25,457 on ₹1,80,000 invested.

## Tax treatment

PPF is described as EEE: deposits qualify for the Section 80C deduction under the old regime (within the ₹1,50,000 overall limit), the interest is tax-free, and the maturity amount is tax-free. Under the new regime there is no 80C deduction, but the interest and maturity remain exempt.

## What is not modelled

- Partial withdrawals (allowed from the seventh financial year) and loans against the balance.
- Rate changes during the term. Each year uses the same rate; a different rate in later years changes the result.
- The exact maturity date. An account matures after 15 full financial years counted from the end of the year in which it was opened, so the real period is slightly over 15 years.
- Penalties for missing the ₹500 minimum in a year.

To extend with contributions, you must tell the post office or bank within one year of maturity; otherwise the extension runs without deposits. All calculation happens in your browser. For a market-linked comparison, the SIP and step-up SIP calculators use the same yearly-return input.`,
		features: [
			"Projects PPF balance with annual compounding on deposits made by 5 April",
			"Validates the ₹500 minimum and ₹1,50,000 maximum yearly deposit",
			"Default rate of 7.1% for Oct–Dec 2026, editable for future quarters",
			"Optional 5-year extension blocks up to 30 years, with or without deposits",
			"Shows total invested, total interest and maturity value",
			"Year-by-year table of deposit, interest and closing balance",
		],
		howToUse: {
			name: "How to estimate your PPF maturity amount",
			steps: [
				{ name: "Enter the yearly deposit", text: "Type how much you will put in each financial year, between ₹500 and ₹1,50,000." },
				{ name: "Check the interest rate", text: "Leave 7.1% or type the rate for the current quarter or a scenario you want to test." },
				{ name: "Choose the term", text: "Select No extension for 15 years, or add one, two or three 5-year blocks." },
				{ name: "Decide on extension deposits", text: "Turn Keep depositing during extension on or off. It only applies when an extension is selected." },
				{ name: "Read the results", text: "Compare Invested, Interest and Maturity, then scroll the Year-by-year balance table." },
			],
		},
		faqs: [
			{ question: "How much will ₹1.5 lakh a year in PPF become after 15 years?", answer: "At 7.1% with each deposit made by 5 April, about ₹40,68,209. You invest ₹22,50,000 and earn roughly ₹18,18,209 in interest." },
			{ question: "Why should I deposit before 5 April?", answer: "PPF interest uses the lowest balance between the 5th and the end of each month. A deposit by 5 April counts for all twelve months of the financial year." },
			{ question: "Is PPF interest taxable?", answer: "No. PPF interest and the maturity amount are tax-free. Deposits also qualify for the 80C deduction under the old regime." },
			{ question: "Can I extend PPF after 15 years?", answer: "Yes, in blocks of five years, with or without fresh deposits. To keep depositing you must inform the bank or post office within one year of maturity." },
			{ question: "Will the rate stay at 7.1%?", answer: "Not necessarily. The government reviews small savings rates every quarter. The calculator uses one rate for every year, so treat the result as an estimate." },
		],
		seoDescription: "Estimate PPF maturity from a yearly deposit at the 7.1% rate, with 5-year extensions, a year-by-year table and the deposit-by-5-April rule explained.",
	},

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
