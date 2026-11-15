import type { ManualToolContent } from "../tool-manual-content";

// Hand-written page content for calculators and everyday utilities, each
// entry checked against the tool component.
export const CALCULATORS_CONTENT: Record<string, ManualToolContent> = {
	"gst-calculator": {
		whatItIs: `This GST calculator works forward from a price that does not yet include tax. You type the exclusive base amount and a GST rate in percent, and three read-only boxes show the base, the tax and the invoice total, each rounded to two decimals. The page opens with ₹100 at 18%, so the first thing you see is Base 100.00, Tax 18.00, Total 118.00.

The arithmetic is one line: tax = amount × rate ÷ 100, and total = amount + tax. Nothing is sent anywhere; the numbers update in your browser as you type.

## A worked example

A freelance designer bills ₹2,500 for a logo and is GST-registered. At 18% the tax is 2,500 × 0.18 = ₹450, so the client pays ₹2,950. For a ₹12,000 order of goods taxed at 5%, the tax is ₹600 and the total ₹12,600.

## Splitting the tax into CGST, SGST or IGST

The tool shows one tax figure. How it appears on the invoice depends on where the supply happens:

- Within one state (intra-state), the tax is split in half between CGST and SGST. ₹450 at 18% becomes ₹225 CGST at 9% plus ₹225 SGST at 9%.
- Between states (inter-state), the full ₹450 is charged as IGST at 18%.
- Union territories without a legislature use UTGST in place of SGST, with the same half-and-half split.

## Taking GST out of an inclusive price

There is no reverse mode on this page, but the manual step is short. Divide the inclusive price by (1 + rate ÷ 100). A ₹1,180 receipt at 18% has a base of 1,180 ÷ 1.18 = ₹1,000 and tax of ₹180. You can then type 1000 into the calculator to confirm the breakdown.

## Which rate to enter

Since the GST Council's rate rationalisation took effect on 22 September 2025, most goods and services fall into a 5% or 18% band, with a 40% rate for a short list of luxury and sin goods and special low rates (such as 0.25% and 3%) for precious stones and metals. Older invoices still show 12% and 28%. The rate field accepts any number, so type whatever applies to your HSN or SAC code; the calculator does not look rates up.

## Limits worth knowing

- Rounding is to two decimals per figure. Some billing software rounds tax per line item, so a long invoice can differ by a few paise.
- Cess, TDS/TCS under GST and reverse-charge cases are not modelled.
- This is arithmetic, not tax advice. Check the rate notification for your product before you issue an invoice.

If you also need a margin on the pre-tax price, the profit margin calculator works on the base amount before GST is added.`,
		features: [
			"Takes an exclusive base amount and any GST rate typed as a percentage",
			"Shows base, tax and total side by side, each to two decimal places",
			"Opens on ₹100 at 18% so the layout is clear before you type",
			"Accepts any rate, including 5%, 18%, 40% or legacy 12% and 28% invoices",
			"Recalculates on every keystroke with no submit button",
			"Runs entirely in the browser; amounts are not stored or uploaded",
		],
		howToUse: {
			name: "How to add GST to a price",
			steps: [
				{ name: "Enter the pre-tax amount", text: "Type the price before GST into the Exclusive base amount field, for example 2500." },
				{ name: "Enter the GST rate", text: "Replace the default 18 with the rate for your goods or service, such as 5." },
				{ name: "Read the breakdown", text: "The Tax box shows the GST amount and the Total box shows what the buyer pays." },
				{ name: "Split if the sale is intra-state", text: "Halve the tax figure to get the CGST and SGST lines; use the full figure as IGST for inter-state sales." },
			],
		},
		faqs: [
			{ question: "How do I calculate GST on ₹10,000 at 18%?", answer: "Multiply 10,000 by 0.18 to get ₹1,800 of GST, for a total of ₹11,800. Type 10000 and 18 into the calculator to see the same figures." },
			{ question: "Can this calculator remove GST from an inclusive price?", answer: "Not directly. Divide the inclusive amount by 1 plus the rate as a decimal (1.18 for 18%) to get the base, then enter that base to see the tax split." },
			{ question: "How is GST divided between CGST and SGST?", answer: "For a sale inside one state the tax is split equally: 18% becomes 9% CGST plus 9% SGST. Inter-state sales carry the whole amount as IGST." },
			{ question: "Are 12% and 28% GST rates still used?", answer: "Most items moved to 5% or 18% from 22 September 2025, with 40% for selected luxury and sin goods. The field accepts any rate, so you can still check older invoices." },
			{ question: "Why does my invoice total differ by a few paise?", answer: "This page rounds each figure to two decimals once. Accounting software may round per line item or to the nearest rupee, which can shift the total slightly." },
		],
		seoDescription: "Add GST to any pre-tax price: enter the amount and rate to see base, tax and total, with a guide to CGST/SGST splits and removing GST from inclusive prices.",
	},

	"emi-calculator": {
		whatItIs: `This EMI calculator answers one question: what fixed amount leaves your account every month on an amortising loan. It takes three inputs, Principal, APR % and Years, and returns the Monthly payment to two decimal places. Default values (200000 at 6.5% for 30 years) give 1,264.14, a typical mortgage illustration.

## The formula it uses

The page applies the standard reducing-balance formula used by Indian banks and most lenders worldwide:

EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1)

Here P is the principal, r is the annual rate divided by 12 and then by 100, and n is the tenure in years multiplied by 12. When the rate is zero the page simply divides the principal by the number of months.

## Three loans, worked through

- Home loan: ₹10,00,000 at 9% for 20 years gives an EMI of about ₹8,997. Over 240 payments you pay roughly ₹21.59 lakh, so the interest cost is about ₹11.59 lakh, more than the amount borrowed.
- Car loan: ₹8,00,000 at 9.5% for 7 years gives about ₹13,075 a month and roughly ₹2.98 lakh of interest.
- Personal loan: ₹5,00,000 at 11% for 5 years gives about ₹10,871 a month and roughly ₹1.52 lakh of interest.

The page shows only the monthly figure. To find total interest, multiply the EMI by the number of months and subtract the principal, as above.

## How to use the number

- Lenders often cap total EMIs at 40% to 50% of net monthly income. Compare the result against your take-home pay, not your CTC.
- Shortening the tenure raises the EMI but cuts interest sharply. Try the same ₹10 lakh at 9% over 15 years: the EMI rises to about ₹10,143, while total interest falls to roughly ₹8.26 lakh.
- A 0.5 percentage point rate difference on a 20-year loan is worth checking before you accept an offer. Change the APR field and compare.

## What the calculator does not include

- Processing fees, insurance bundled into the loan, GST on fees and prepayment charges.
- Floating-rate resets. The figure assumes the same rate for the whole tenure.
- Part-prepayments and a month-by-month amortisation table.
- The APR field is the nominal annual rate. If a lender quotes a flat rate instead, the effective reducing-balance rate is much higher, so ask for the reducing rate before comparing.

For a vehicle with a down payment or trade-in, the car loan calculator subtracts both before working out the instalment. For a home purchase, the mortgage calculator starts from the property price and down payment and also reports total interest. Treat every figure here as an estimate; your sanction letter is the binding number.`,
		features: [
			"Uses the reducing-balance EMI formula with a monthly rate of APR ÷ 12",
			"Three inputs only: principal, annual rate and tenure in years",
			"Monthly payment shown to two decimal places as you type",
			"Handles 0% loans by dividing the principal evenly across the months",
			"Currency-neutral, so it works for rupee, dollar or euro loans",
			"No sign-up and no data leaves the browser",
		],
		howToUse: {
			name: "How to calculate a loan EMI",
			steps: [
				{ name: "Enter the loan amount", text: "Type the amount you will borrow in the Principal field, without commas, for example 1000000." },
				{ name: "Enter the interest rate", text: "Put the lender's annual reducing-balance rate in APR %, for example 9." },
				{ name: "Enter the tenure", text: "Type the repayment period in years; use decimals such as 2.5 for 30 months." },
				{ name: "Read the EMI", text: "The Monthly payment box updates immediately with the instalment amount." },
				{ name: "Work out total interest", text: "Multiply the EMI by the number of months and subtract the principal to see the full cost of borrowing." },
			],
		},
		faqs: [
			{ question: "What is the EMI on a ₹10 lakh loan at 9% for 20 years?", answer: "About ₹8,997 per month. Over 240 months you repay roughly ₹21.59 lakh, of which about ₹11.59 lakh is interest." },
			{ question: "Does the EMI include processing fees or insurance?", answer: "No. The page computes the instalment on principal and interest only. Add fees separately or include them in the principal if the lender finances them." },
			{ question: "Should I choose a longer tenure for a lower EMI?", answer: "A longer tenure lowers the monthly amount but raises total interest. Compare both tenures here and multiply each EMI by its months to see the difference." },
			{ question: "Is a flat interest rate the same as the APR this calculator expects?", answer: "No. A flat rate charges interest on the original amount for the whole term, so its true reducing-balance rate is far higher. Enter the reducing-balance rate." },
			{ question: "Can I use it for a floating-rate home loan?", answer: "Yes, as a snapshot at today's rate. When the rate resets, enter the outstanding principal, new rate and remaining years to get the revised EMI." },
		],
		seoDescription: "Work out the monthly EMI on a home, car or personal loan from amount, rate and tenure with the reducing-balance formula. Worked examples included.",
	},

	"percentage-calculator": {
		whatItIs: `This page does one percentage job and does it precisely: it tells you what share one number is of another. Enter a Part and a Whole and the Result box shows (Part ÷ Whole) × 100 to four decimal places, followed by a percent sign. If the Whole is zero or either box holds something that is not a number, the result stays empty instead of showing a misleading value.

## Everyday examples

- Exam marks: 412 out of 500 gives 82.4000%.
- Attendance: 45 classes attended out of 60 gives 75.0000%.
- Budget share: ₹18,000 rent out of ₹65,000 take-home pay gives 27.6923%.
- Survey: 7 yes votes from 9 responses gives 77.7778%, where the four decimals show that the figure is a repeating fraction rather than a round number.

## Using it for percentage increase or decrease

The page has no separate change mode, but one subtraction turns any change question into a part-of-whole question:

- Put the difference (new minus old) in Part and the original value in Whole.
- A salary that rises from ₹40,000 to ₹46,000: Part 6000, Whole 40000, result 15.0000% increase.
- A price that falls from ₹1,200 to ₹900: Part −300, Whole 1200, result −25.0000%, a 25% decrease. Negative inputs are accepted.

Always divide by the starting value. Dividing the same ₹300 drop by ₹900 gives 33.3333%, which answers a different question: how much the price must rise to get back to ₹1,200.

## Finding X% of a number

To get 18% of 2,500, multiply rather than divide: 2,500 × 18 ÷ 100 = 450. You can confirm it here by entering Part 450 and Whole 2500, which returns 18.0000%. For tax on a price, the GST calculator does that multiplication for you and adds the total.

## Percentage points versus percent

If an interest rate moves from 8% to 10%, it rose by 2 percentage points but by 25 percent (Part 2, Whole 8). News reports often mix the two, and the second figure is the one this calculator produces.

## Reversing a discount or markup

A shop tag reads ₹850 after a 15% discount and you want the original price. The discount is a share of the original, not of ₹850, so divide by the remaining share: 850 ÷ 0.85 = ₹1,000. Check it here with Part 150 and Whole 1000, which returns 15.0000%. The same logic undoes a markup: a ₹1,380 price that includes a 15% markup came from 1,380 ÷ 1.15 = ₹1,200.

## Precision and privacy

Results keep four decimals so you can round them yourself to whatever your form or report requires. Everything is computed in the browser as you type, with no account and nothing stored.

For marks converted from CGPA, use the CGPA to percentage calculator, which applies the university multiplier instead of a plain ratio.`,
		features: [
			"Computes Part ÷ Whole × 100 with four decimal places",
			"Accepts negative values, so decreases come out as negative percentages",
			"Leaves the result blank when the Whole is zero instead of showing an error number",
			"Recalculates live on every keystroke",
			"Works for marks, attendance, budgets, survey results and price changes",
			"Runs locally in the browser with nothing saved",
		],
		howToUse: {
			name: "How to find what percent one number is of another",
			steps: [
				{ name: "Enter the part", text: "Type the portion you are measuring, such as marks scored or the amount of a change, into Part." },
				{ name: "Enter the whole", text: "Type the total or the starting value into Whole, such as maximum marks or the old price." },
				{ name: "Read the result", text: "The Result box shows the percentage to four decimals." },
				{ name: "Round for your use", text: "Round the figure to the precision your form or report asks for, for example 82.4%." },
			],
		},
		faqs: [
			{ question: "How do I calculate percentage of marks?", answer: "Enter the marks you scored as Part and the maximum marks as Whole. For 412 out of 500 the result is 82.4000%." },
			{ question: "How do I calculate a percentage increase?", answer: "Subtract the old value from the new one, enter that difference as Part and the old value as Whole. ₹40,000 to ₹46,000 is a 15% increase." },
			{ question: "Why is the result blank?", answer: "The Whole field is zero or one of the fields contains text that is not a number. Division by zero has no percentage, so the page shows nothing." },
			{ question: "How do I find 15% of a number with this tool?", answer: "Multiply the number by 15 and divide by 100. The page measures part-of-whole ratios, so you can enter your answer and the number to check it returns 15%." },
			{ question: "What is the difference between percent and percentage points?", answer: "A rate moving from 8% to 10% rose 2 percentage points, which is a 25% relative increase. This calculator gives the relative figure." },
		],
		seoDescription: "Find what percent one number is of another to four decimals. Use it for marks, attendance and budgets, or work out percentage increase and decrease.",
	},

	"sip-calculator": {
		whatItIs: `The SIP tab estimates what a fixed monthly investment could grow to if it earned a steady annual return. You enter Monthly Investment, Expected Return Rate (% p.a.) and Time Period (years); the results card shows Invested Amount, Est. Returns and Total Value in rupees, rounded to the nearest rupee. It opens on ₹5,000 a month at 12% for 10 years.

## The formula behind the result

The calculator treats each instalment as invested at the start of its month, which is how most mutual fund SIP calculators in India present it:

Future value = P × ((1 + i)^n − 1) ÷ i × (1 + i)

P is the monthly amount, i is the annual return divided by 12 and by 100, and n is the number of months. Invested Amount is simply P × n, and Est. Returns is the difference between the two.

## Worked examples

- ₹5,000 a month at 12% for 10 years: invested ₹6,00,000, estimated value about ₹11,61,695, gains about ₹5,61,695.
- Same ₹5,000 for 20 years: invested ₹12,00,000, estimated value about ₹49,95,740. Doubling the period roughly quadruples the value because later gains compound on earlier ones.
- ₹5,000 a month for 10 years at 10% instead of 12%: about ₹10,32,760, roughly ₹1.29 lakh less. Small changes in the assumed return move the answer a lot, so test a cautious rate too.
- ₹10,000 a month at 12% for 15 years: invested ₹18,00,000, estimated value about ₹50,45,760.

## What the estimate assumes

- The same return every single month. Real equity funds rise and fall, so the actual value on any date can be well above or below this line.
- A constant monthly amount. Step-up SIPs that grow each year are not modelled.
- No expense ratio deduction beyond what is built into the return you type, no exit load, and no tax on redemption. Equity fund gains above the annual exemption are taxed when you sell.
- Inflation is ignored. ₹50 lakh in 15 years will buy less than ₹50 lakh today; the inflation calculator shows how much less.

Past fund returns are not a promise of future ones, and this page is a planning aid, not investment advice.

## Other tabs on the same page

The Fixed Deposit tab compounds a lump sum quarterly, the convention most Indian banks use, and shows principal, interest and maturity value. The Salary tab gives a rough monthly take-home from CTC and bonus. For a lump-sum investment with a different compounding frequency or regular top-ups, the compound interest calculator lets you set both.`,
		features: [
			"Uses the start-of-month SIP formula common to Indian mutual fund calculators",
			"Shows invested amount, estimated returns and total value in rupees",
			"Defaults to ₹5,000 a month at 12% for 10 years for a quick baseline",
			"Accepts any monthly amount, return rate and number of years",
			"Fixed Deposit tab with quarterly compounding on the same page",
			"Calculated in the browser; inputs are not saved or sent",
		],
		howToUse: {
			name: "How to estimate SIP returns",
			steps: [
				{ name: "Set the monthly amount", text: "Type how much you plan to invest each month, for example 5000." },
				{ name: "Choose an expected return", text: "Enter an annual return you consider realistic; try a cautious figure such as 10% as well as an optimistic one." },
				{ name: "Enter the time period", text: "Type the number of years you intend to keep the SIP running." },
				{ name: "Compare invested and total value", text: "Read Invested Amount, Est. Returns and Total Value to see how much of the result is growth." },
				{ name: "Adjust for inflation", text: "Use the inflation calculator on the total to see its value in today's money." },
			],
		},
		faqs: [
			{ question: "What will ₹5,000 a month in a SIP become in 10 years?", answer: "At an assumed 12% a year, about ₹11.6 lakh from ₹6 lakh invested. At 10% it is about ₹10.3 lakh. Actual results depend on the fund's real returns." },
			{ question: "Is the SIP calculator result guaranteed?", answer: "No. It assumes the same return every month. Market-linked funds fluctuate, so treat the figure as one scenario, not a forecast." },
			{ question: "Why does this calculator multiply by (1 + i) at the end?", answer: "It assumes each instalment is invested at the start of the month, so every instalment earns one extra month of return compared with end-of-month timing." },
			{ question: "Does it include tax or fund charges?", answer: "No. Enter a return that is already net of the expense ratio, and account for capital gains tax separately when you redeem." },
			{ question: "Can I calculate a step-up SIP?", answer: "Not on this tab. You can approximate one by running each year's amount separately, or use it to compare a flat SIP against a larger starting amount." },
		],
		seoDescription: "Estimate SIP maturity value from a monthly amount, expected return and years, with invested amount and gains shown. Worked examples and assumptions explained.",
	},

	"income-tax-calculator": {
		whatItIs: `This calculator compares the tax on a salary under India's old and new regimes side by side and names the cheaper one. You enter Gross Annual Salary plus four old-regime deductions: Section 80C (capped at ₹1,50,000), Section 80D (capped at ₹25,000), HRA Exemption and Other Deductions. The page then shows taxable income and total tax plus 4% cess for each regime, the recommended regime and the difference between them.

## Important: the new-regime slabs on this page are out of date

The new regime in this version of the calculator applies a ₹75,000 standard deduction and these slabs: nil up to ₹3 lakh, 5% from ₹3 to ₹7 lakh, 10% from ₹7 to ₹10 lakh, 15% from ₹10 to ₹12 lakh, 20% from ₹12 to ₹15 lakh and 30% above ₹15 lakh, with the Section 87A rebate wiping out tax only when taxable income is at or below ₹7 lakh. Those were the FY 2024-25 rules, even though the result card is labelled FY 26-27.

Since FY 2025-26 the new regime uses nil up to ₹4 lakh, then 5% (₹4–8 lakh), 10% (₹8–12 lakh), 15% (₹12–16 lakh), 20% (₹16–20 lakh), 25% (₹20–24 lakh) and 30% above ₹24 lakh, with a rebate of up to ₹60,000 that makes tax nil for taxable income up to ₹12 lakh. As a result, this page overstates new-regime tax for most salaries above ₹7.75 lakh gross. On the default ₹12,00,000 salary it shows ₹71,500, while the current rules give nil, because taxable income is ₹11,25,000. At ₹20,00,000 gross it shows ₹2,78,200 against about ₹1,92,400 under the current slabs. Use the old-regime column as a reasonable estimate and verify the new-regime figure on the Income Tax Department's own calculator until this one is updated.

## How the old regime is computed

- Taxable income = gross − ₹50,000 standard deduction − 80C (max ₹1.5 lakh) − 80D (max ₹25,000) − HRA exemption − other deductions.
- Slabs: nil to ₹2.5 lakh, 5% to ₹5 lakh, 20% to ₹10 lakh, 30% above.
- Tax is set to nil when taxable income is ₹5 lakh or less (the 87A rebate), and 4% health and education cess is added.

Worked example with the defaults: ₹12,00,000 gross with ₹1.5 lakh 80C, ₹25,000 80D and ₹50,000 HRA leaves ₹9,25,000 taxable. Tax is ₹12,500 + ₹85,000 = ₹97,500, plus ₹3,900 cess, so ₹1,01,400.

## What it leaves out

- Surcharge on incomes above ₹50 lakh and marginal relief just above the rebate limit.
- The 80D cap for senior-citizen parents (₹50,000) — the field stops at ₹25,000.
- Employer NPS under 80CCD(2), which is allowed in both regimes; type it in Other Deductions only for the old-regime side.
- Capital gains, business income and special-rate income.

The HRA field expects the exempt amount you have already worked out, not your full house rent allowance. This is an estimate for planning, not tax advice. For monthly take-home after PF and professional tax, try the salary calculator.`,
		features: [
			"Old and new regime results side by side with a recommended regime",
			"Old regime applies ₹50,000 standard deduction, 80C, 80D, HRA and other deductions",
			"80C input capped at ₹1,50,000 and 80D at ₹25,000 automatically",
			"Adds 4% health and education cess to both regimes",
			"Shows the rupee difference between the two regimes",
			"Runs in the browser; salary figures are never uploaded",
		],
		howToUse: {
			name: "How to compare old and new tax regimes",
			steps: [
				{ name: "Enter gross salary", text: "Type your gross annual salary before deductions, for example 1200000." },
				{ name: "Add 80C and 80D", text: "Enter PF, ELSS, PPF and similar investments under 80C and health insurance premiums under 80D." },
				{ name: "Enter the HRA exemption", text: "Type the exempt portion of your HRA, which is the lowest of actual HRA, rent minus 10% of basic, and 50% or 40% of basic." },
				{ name: "Add other deductions", text: "Include items such as home-loan interest or 80CCD(1B) NPS that apply in the old regime." },
				{ name: "Check the new-regime figure", text: "Compare both columns, and verify the new-regime tax against the current FY 2026-27 slabs as explained above." },
			],
		},
		faqs: [
			{ question: "Is income up to ₹12 lakh tax-free in the new regime?", answer: "Under the rules in force since FY 2025-26, taxable income up to ₹12 lakh gets a rebate that makes tax nil, so salaried people with up to ₹12.75 lakh gross pay none. This page still applies the older ₹7 lakh limit." },
			{ question: "Which regime is better for me?", answer: "The old regime tends to win only when you claim large deductions such as full 80C, HRA and home-loan interest. Enter your real figures in the old-regime fields and compare with the current new-regime slabs." },
			{ question: "Does the calculator include surcharge?", answer: "No. Surcharge applies to income above ₹50 lakh and is not modelled, so high-income results are understated." },
			{ question: "What should I enter in HRA exemption?", answer: "Only the exempt part of HRA: the lowest of the HRA received, rent paid minus 10% of basic salary, and 50% of basic in metro cities or 40% elsewhere." },
			{ question: "Is this result final for filing my return?", answer: "No. It is a planning estimate. Your Form 16 and the Income Tax Department's e-filing calculator are the figures to rely on." },
		],
		seoDescription: "Compare old and new regime income tax on a salary with 80C, 80D and HRA deductions and 4% cess. Read the note on which slabs this version applies.",
	},

	"compound-interest-calculator": {
		whatItIs: `This compound interest calculator projects a lump sum, plus an optional amount added every period, at a fixed annual rate. It has five inputs, Initial amount, Annual rate (%), Years, Compounds / year and Added each period, and three outputs: Contributed, Interest earned and Future value, each to two decimals. The page opens on 10,000 at 7% for 10 years, compounded 12 times a year with no additions.

## The formulas

For the lump sum: FV = P × (1 + r/n)^(n × t), where r is the annual rate as a decimal, n the number of compounding periods per year and t the years.

For regular additions: FV = C × ((1 + r/n)^(n × t) − 1) ÷ (r/n), where C is the amount added each period. The additions are treated as made at the end of each period, and they follow the compounding frequency: with 12 compounds a year the addition is monthly, with 4 it is quarterly. If the rate is zero the additions are simply summed.

Contributed is P plus C times the number of periods, and Interest earned is Future value minus Contributed.

## How much compounding frequency matters

Starting with 10,000 at 7% for 10 years:

- Yearly (1): 19,671.51
- Quarterly (4): 20,015.97
- Monthly (12): 20,096.61
- Daily (365): 20,136.18

Going from yearly to monthly adds about 425 over the decade; going from monthly to daily adds only about 40. The rate and the time matter far more than the frequency.

## Adding money each month

Keep the defaults and set Added each period to 500. You contribute 70,000 in total (10,000 + 500 × 120), the future value is about 1,06,639.02 and interest earned is about 36,639.02. The same 500 a month over 20 years would compound much further, because each year's additions keep earning for longer.

## Matching real products

- Indian bank fixed deposits usually compound quarterly: set Compounds / year to 4. ₹1,00,000 at 8% for 5 years reaches about ₹1,48,594.74.
- Savings accounts often credit interest quarterly but calculate it daily; 4 is a reasonable approximation.
- Mutual fund SIPs are better handled by the SIP calculator, which assumes start-of-month investing.
- Recurring deposits use a specific quarterly convention; the RD calculator follows it.

## Limits

The rate stays constant for the whole period, taxes on interest are not deducted, and inflation is ignored. Additions cannot follow a different schedule from compounding. Figures are estimates for planning, not financial advice, and every calculation happens in your browser.`,
		features: [
			"Standard compound formula with any number of compounding periods per year",
			"Optional regular addition each period, treated as paid at period end",
			"Shows total contributed, interest earned and future value separately",
			"Zero-rate case handled by summing the additions",
			"Currency-neutral inputs for rupees, dollars or any other unit",
			"All arithmetic runs in the browser",
		],
		howToUse: {
			name: "How to calculate compound interest with regular additions",
			steps: [
				{ name: "Enter the starting amount", text: "Type the lump sum invested today into Initial amount, or 0 if you are only adding regularly." },
				{ name: "Set rate and years", text: "Enter the annual interest rate in percent and the number of years." },
				{ name: "Choose compounding frequency", text: "Type 1 for yearly, 4 for quarterly, 12 for monthly or 365 for daily." },
				{ name: "Add a regular contribution", text: "Enter the amount added every compounding period; with 12 per year this is a monthly deposit." },
				{ name: "Read the results", text: "Compare Contributed with Interest earned to see how much of the Future value is growth." },
			],
		},
		faqs: [
			{ question: "What is ₹10,000 at 7% compounded monthly after 10 years?", answer: "About ₹20,096.61, so interest earned is about ₹10,096.61. Compounded yearly it would be about ₹19,671.51." },
			{ question: "Does compounding more often make a big difference?", answer: "Less than people expect. At 7% over 10 years, moving from monthly to daily compounding adds only about ₹40 on ₹10,000." },
			{ question: "When are the regular additions applied?", answer: "At the end of each compounding period, so a deposit earns nothing in the period it is made. Additions follow the compounding frequency." },
			{ question: "How do I model a bank fixed deposit?", answer: "Set Compounds / year to 4 for quarterly compounding and Added each period to 0. ₹1 lakh at 8% for 5 years gives about ₹1.49 lakh." },
			{ question: "Is tax on interest included?", answer: "No. Interest from deposits is taxable at your slab rate in India, so the post-tax figure will be lower." },
		],
		seoDescription: "Project a lump sum and regular additions at any compounding frequency. See contributed amount, interest earned and future value, with worked examples.",
	},
};
