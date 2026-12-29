import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `The tax-free part of your house rent allowance is the smallest of three amounts, and the rest is added to your taxable salary. Someone in Bengaluru with ₹50,000 basic pay, ₹25,000 HRA and ₹30,000 rent a month has all ₹3,00,000 of the year's HRA exempt in 2026-27. Under the rules of the year before, only ₹2,40,000 was.

## The three limits

- The HRA you received.
- The rent you paid minus 10% of your salary.
- 50% of your salary in eight cities, or 40% everywhere else.

"Salary" is much narrower here than on your payslip. It means basic pay, dearness allowance if it counts for retirement benefits, and commission fixed as a percentage of turnover. Special allowance, bonus and everything else stay out, which is why the form has only these three boxes.

## The city list grew in 2026

Until 2025-26 the 50% limit covered Delhi, Mumbai, Kolkata and Chennai. From 2026-27, rule 279 of the Income-tax Rules, 2026 adds Bengaluru, Hyderabad, Pune and Ahmedabad. The city that counts is the one where the rented home is, not the office. Noida, Gurugram and Navi Mumbai are not named in the rule, so choose Any other city for them. If your payroll still uses 40% for one of the new cities, point your employer to the rule.

## The opening example, limit by limit

Over a year the Bengaluru salary is ₹6,00,000, the HRA ₹3,00,000 and the rent ₹3,60,000.

- HRA received: ₹3,00,000
- Rent minus 10% of salary: ₹3,60,000 − ₹60,000 = ₹3,00,000
- City limit: ₹3,00,000 at 50%, or ₹2,40,000 at 40%

In 2026-27 the three are equal and nothing is taxed. Switch Financial year to 2025-26 and the city limit becomes the lowest, which leaves ₹60,000 taxable.

## When the rent is the limit

Take basic pay of ₹40,000 a month in Delhi, HRA of ₹16,000 and rent of ₹12,000. Rent minus 10% of salary is ₹1,44,000 − ₹48,000 = ₹96,000 for the year. That is below the HRA (₹1,92,000) and below half the salary (₹2,40,000), so ₹96,000 is exempt. Asking your employer for a higher HRA would change nothing here. With rent at 10% of salary or less, the exemption is zero.

## Before you claim it

- It exists only in the old tax regime. The new regime is the default, so you have to choose the old one.
- Employers collect the claim on Form 124 from 2026-27, in place of Form 12BB. They ask for the landlord's PAN when the rent is above ₹1,00,000 a year.
- If your rent, city or pay changed during the year, work out each part separately and add the results.
- People who pay rent but get no HRA have a different deduction with its own cap. It is not covered here.

An exemption lowers your tax only if the old regime is the better one for you. Enter the result in the income tax calculator to find out.`,
	features: [
		"Works out all three limits and marks the one that applies",
		"City lists for 2025-26 and for 2026-27, with eight cities at 50%",
		"Monthly or annual amounts in, yearly result out",
		"Separate boxes for basic pay, qualifying DA and turnover commission",
		"Exempt and taxable HRA next to each other",
		"Tells you when the rent is too low for any exemption",
	],
	howToUse: {
		name: "How to calculate your HRA exemption",
		steps: [
			{ name: "Choose the period", text: "Pick Monthly amounts or Annual amounts, whichever your payslip shows." },
			{ name: "Set the year and city", text: "Select the Financial year and the City where you rent. Together they decide between 50% and 40%." },
			{ name: "Enter the pay", text: "Type Basic salary, and dearness allowance or commission only if they qualify." },
			{ name: "Enter HRA received and Rent paid", text: "Use the same period for both." },
			{ name: "Read the Annual result", text: "Exempt HRA and Taxable HRA come first, with the three limits below them." },
		],
	},
	faqs: [
		{ question: "Can I claim HRA in the new tax regime?", answer: "No. The whole HRA is taxable there. Only the old regime has the exemption." },
		{ question: "Is Bengaluru a metro city for HRA?", answer: "From 2026-27 it is treated like one: rule 279 gives it the 50% limit, together with Hyderabad, Pune and Ahmedabad. For 2025-26 and earlier it is 40%." },
		{ question: "Why is my exemption lower than my rent?", answer: "Because 10% of your salary is always subtracted from the rent, and the HRA itself and the city limit can cut it further." },
		{ question: "Do I need my landlord's PAN?", answer: "Yes, if you pay more than ₹1,00,000 rent in a year. Below that, rent receipts are normally enough for the employer." },
		{ question: "Can I pay rent to my parents and claim HRA?", answer: "Yes, if they own the home and you really pay them, best by bank transfer with a rent agreement. They have to declare the rent as income, and Form 124 asks how you are related to the landlord." },
	],
	seoDescription: "Find how much of your HRA is tax-free under the old regime. Uses the three-limit rule and the eight cities at 50% from 2026-27, with each limit shown.",
};
