import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `At 25, with ₹30,000 of basic pay, ₹1 lakh already in EPF and a 5% raise each year, you would retire at 58 with about ₹2.13 crore if the interest rate stayed at 8.25%. Your own contributions make up ₹34.59 lakh of that, your employer's ₹26.34 lakh, and interest ₹1.51 crore.

The split of the employer's share is the part many estimates get wrong, and it changed in September 2026.

## What happens to the employer's 12%

You pay 12% of basic pay plus dearness allowance, and all of it goes to EPF. Your employer pays 12% as well, but for pension members 8.33% of wages is first sent to the Employees' Pension Scheme (EPS). That pension part is limited by the wage ceiling, which rose from ₹15,000 to ₹25,000 a month on 17 September 2026. So the most that can go to pension is now ₹2,083 a month, up from ₹1,250.

On ₹30,000 the employer's ₹3,600 divides into ₹2,083 for pension and ₹1,517 for EPF. Taking 3.67% of ₹30,000, a common shortcut, would give ₹1,101 and understate your balance every month. The shortcut is right only for wages up to the ceiling.

## Choose the option that matches your payslip

- PF on full basic pay: both shares are 12% of the actual figure.
- PF up to the ceiling: contributions stop at ₹3,000 a month each. For the example above, the balance at 58 drops to ₹88.66 lakh.
- Not in EPS: the whole employer share goes to EPF. This applies, for instance, to someone who joined with wages above the ceiling.

If you put in more than 12% as voluntary PF, raise Your contribution. At 20% the example reaches ₹2.93 crore. The employer does not match the extra.

## How interest is counted

EPFO works out interest on monthly balances but adds it once a year. A contribution starts earning on the first day of the month after it is credited. Twelve equal contributions therefore earn 66 months of interest in their first year, not 78. For ₹1,00,000 at the start plus ₹5,117 a month, that comes to ₹10,572 for year one. Pension contributions earn nothing here, since they are not in your account.

Contributions to EPS stop at 58. If you enter a later retirement age, the full 12% goes to EPF from then on.

## Assumptions to keep in mind

8.25% is the rate declared for 2025-26, and it is set afresh every year. At 7.25% throughout, the example ends at ₹1.79 crore, ₹34 lakh lower. The wage ceiling is also held constant, though over 33 years it is likely to move. Withdrawals, gaps between jobs and tax on interest from large contributions are not modelled. ₹2.13 crore in 33 years will also buy much less than it does today.`,
	features: [
		"Employer share divided between EPF and EPS with the ₹25,000 ceiling, or any ceiling you type",
		"PF on full basic pay or only up to the ceiling",
		"Voluntary PF above 12%",
		"Interest from the month after each contribution, credited yearly as EPFO does",
		"First month's figures to compare with your payslip",
		"Table of pay, both contributions, interest and balance for every year",
	],
	howToUse: {
		name: "How to estimate your EPF balance",
		steps: [
			{ name: "Enter pay and balance", text: "Type Monthly basic pay + DA from your payslip and EPF balance today from your passbook." },
			{ name: "Set the years", text: "Fill in Your age, Retirement age and an average Yearly pay rise." },
			{ name: "Match your deduction", text: "Set PF is paid on and the EPS choice. Your own share under First month should equal the PF line on your payslip." },
			{ name: "Test the rate", text: "Lower the EPF interest rate by a point to see a cautious result." },
		],
	},
	faqs: [
		{ question: "What is the EPF interest rate now?", answer: "8.25% for 2025-26, the third year running at that level. The 2026-27 rate had not been declared when this page was last checked in December 2026, so the calculator starts from 8.25% and lets you change it." },
		{ question: "What is the new PF wage ceiling?", answer: "₹25,000 a month from 17 September 2026. Employees earning up to that amount must be enrolled in EPF and EPS, and the employer's pension share is capped at ₹2,083 a month." },
		{ question: "Why is the employer's EPF share smaller than mine?", answer: "Part of it goes to your pension. For a wage of ₹20,000, EPFO's own example shows ₹2,400 from you, ₹1,666 to EPS and ₹734 to EPF." },
		{ question: "Will my take-home pay fall because of the higher ceiling?", answer: "It can, if your PF used to stop at ₹15,000. At a PF wage of ₹20,000 your share rises from ₹1,800 to ₹2,400 a month, and the employer's share rises too." },
		{ question: "Does this show my EPS pension?", answer: "No. It only totals what is paid into EPS. The pension depends on your pensionable salary and years of service, under a separate formula." },
		{ question: "Can I use it for 10% PF establishments?", answer: "Not exactly. Certain notified establishments contribute 10%, while this calculator always uses 12% for the employer and at least 12% for you." },
	],
	seoDescription: "Project your EPF balance at retirement with the ₹25,000 wage ceiling, EPS split, 8.25% interest, pay rises and VPF. Withdrawals are not modelled.",
};
