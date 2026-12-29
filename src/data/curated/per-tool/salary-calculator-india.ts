import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This calculator turns a yearly CTC into the salary that reaches your bank account each month, using the income tax rules of financial year 2026-27. It takes out the employer's share of PF and gratuity first, then your own PF, professional tax and income tax, and it does the tax sum for the new and the old regime side by side.

## ₹12 lakh CTC, step by step

The numbers that load with the page are a CTC of ₹12,00,000 with a bonus of ₹1,00,000 in it and basic pay at 50% of the rest.

- Basic pay is ₹5,50,000 a year
- The employer's PF (₹66,000) and gratuity (₹26,442) are part of the CTC but not of your payslip, which leaves a gross salary of ₹11,07,558
- Your own PF is another ₹66,000 and professional tax is ₹2,500
- After the ₹75,000 standard deduction the taxable income is ₹10,32,558, and the rebate brings the tax to zero in the new regime

You get ₹78,255 a month, plus the bonus. In the old regime with no investments beyond PF the same offer gives ₹70,428 a month, because ₹1,14,724 goes in tax.

## New regime rates for 2026-27

- Up to ₹4 lakh: nil
- ₹4 to 8 lakh: 5%
- ₹8 to 12 lakh: 10%
- ₹12 to 16 lakh: 15%
- ₹16 to 20 lakh: 20%
- ₹20 to 24 lakh: 25%
- Above ₹24 lakh: 30%

A resident with taxable income up to ₹12 lakh pays nothing, thanks to a rebate of up to ₹60,000. Just above that line the tax is limited to the amount by which you cross it. A 4% cess is added at the end, and a surcharge starts above ₹50 lakh.

## Is the old regime ever better?

It takes large deductions. On a CTC of ₹18 lakh, even with the full ₹1.5 lakh of 80C investments and ₹4 lakh of HRA exemption and other deductions, the new regime is still ₹10,722 cheaper. Type your own figures in the deductions panel before you tell your employer which regime you want.

## The new PF ceiling

From 17 September 2026 the wage ceiling for compulsory PF is ₹25,000 a month, up from ₹15,000. If your employer deducts PF only up to the ceiling, your share is now ₹3,000 a month instead of ₹1,800. Many companies deduct 12% of the full basic pay; ask which one applies, since it changes the take-home by thousands of rupees. A smaller deduction is not free money, because the PF is your own savings.

Rates come from the Finance Bill 2026 memorandum and the Income-tax Act, 2025, and the ceiling from the EPFO notification.`,
	features: [
		"Income tax for 2026-27 in both regimes, with the cheaper one named",
		"Employer PF and gratuity separated from what you are paid",
		"PF on full basic pay, on the ₹25,000 ceiling, or none",
		"Bonus shown apart, after the tax it causes",
		"Rebate, marginal relief, surcharge and cess listed line by line",
		"Old-regime slabs for ages below 60, 60 to 79 and 80 or older",
	],
	howToUse: {
		name: "How to work out in-hand salary from CTC",
		steps: [
			{ name: "Enter the offer", text: "Type the Yearly CTC and the bonus or variable pay counted inside it." },
			{ name: "Set basic pay and PF", text: "Your offer letter shows the basic pay. Choose under PF is deducted on whether the ceiling applies." },
			{ name: "Check the two switches", text: "Turn them off if the employer's PF share or gratuity comes on top of the CTC." },
			{ name: "Add old-regime deductions", text: "Enter investments, HRA exemption and similar amounts if you have them." },
			{ name: "Compare New regime and Old regime", text: "Switch between the tabs to see the monthly pay and the tax of each." },
		],
	},
	faqs: [
		{ question: "Why is my in-hand salary so much lower than CTC divided by 12?", answer: "CTC is what you cost the company. It includes the employer's PF share, gratuity you receive only after leaving, and often a bonus that is paid once a year." },
		{ question: "What salary is tax-free in 2026-27?", answer: "A gross salary of ₹12,75,000 has no income tax in the new regime: ₹75,000 is the standard deduction and the rebate covers the rest. The rebate is only for residents." },
		{ question: "Is professional tax the same in every state?", answer: "No. Several states do not charge it, and no state may charge more than ₹2,500 a year. Enter the yearly amount from your payslip." },
		{ question: "Does HRA lower my tax in the new regime?", answer: "No, the HRA exemption and 80C deductions belong to the old regime. The new one gives the ₹75,000 standard deduction and lower rates instead." },
		{ question: "How is gratuity in a CTC calculated?", answer: "As 15 days of basic pay for each year on a 26-day month, which is 4.81% of basic. You normally receive it when you leave after five years." },
		{ question: "Why does my payslip differ by a few hundred rupees?", answer: "Employers change the monthly tax as your declarations and joining date require, and some deduct ESI, meal cards or a welfare fund. Those are not included here." },
	],
	seoDescription: "Turn a yearly CTC into monthly in-hand pay with the 2026-27 tax slabs, both regimes, employer PF, gratuity, professional tax and the new ₹25,000 PF ceiling.",
};
