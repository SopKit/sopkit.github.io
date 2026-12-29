import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Gratuity in India is your last monthly wage × 15 ÷ 26 × years of service. On ₹50,000 of basic pay and DA after 10 years, that is ₹2,88,462. The law caps the amount at ₹20 lakh, and a regular employee needs five years of continuous service to claim it.

Since 21 November 2025 the rules come from the Code on Social Security, 2020, which replaced the Payment of Gratuity Act of 1972. The formula survived. Two other things changed.

## Low basic pay no longer means low gratuity

Under the Code, allowances such as HRA and conveyance can make up at most half of total pay when wages are worked out. Anything beyond that is added back. Take someone with ₹40,000 basic on total pay of ₹1,00,000. The wage for gratuity becomes ₹50,000. For 12 years and 8 months the amount is ₹3,75,000, where basic pay alone would give ₹3,00,000. Fill in Total monthly pay to have this checked. Leave it empty if your basic pay is already at least half.

## Fixed-term staff qualify after one year

If you were hired on a fixed-term contract, the five-year wait does not apply. One year is enough, and payment is in proportion: 2 years and 3 months on ₹40,000 comes to 40,000 × 15 ÷ 26 × 2.25, or ₹51,923.

There is also no minimum when someone dies or is disabled in service. After a death the amount goes to the nominee or heirs.

## Counting the years

For regular employees, a last part-year of more than six months counts as a full year and a shorter one is dropped. So 10 years 7 months is 11 years, and 10 years 6 months is 10. Near one of those edges, a few weeks can be worth half a month's pay.

People often ask about 4 years and 240 days. The Madras High Court once accepted it as five years, because 240 working days can make up a year of continuous service. Other courts have not agreed, and employers may refuse. This calculator uses five full years, so if you are in that gap, get advice before you give up the claim.

## If your employer is outside the law

The Code covers factories, mines and similar workplaces, and shops and establishments with 10 or more employees. Below that, gratuity is whatever your contract says. Choose Employer outside the gratuity law to see the half-month formula, 15 ÷ 30, on your average pay for the last ten months and completed years only. Income tax uses that formula to decide how much of such a payment is exempt.

## Tax

For private-sector employees, gratuity is exempt up to ₹20 lakh, counted over your whole career and across employers. If you received ₹8 lakh tax-free from an earlier job, ₹12 lakh of the limit is left. A company may pay more than the law requires, and the part above the exempt amount is taxed as salary.`,
	features: [
		"Regular, fixed-term, disablement, death and non-covered cases, each with its own rule",
		"Half-of-total-pay test from the Code on Social Security",
		"Months above six rounded up only where the law does so",
		"Tells you how many months are missing when you do not qualify yet",
		"₹20 lakh ceiling applied, with the uncapped figure shown next to it",
		"Shows the wage, years and formula used, ready to copy",
	],
	howToUse: {
		name: "How to calculate gratuity",
		steps: [
			{ name: "Pick your situation", text: "Choose from the Situation list. The note under it states the minimum service." },
			{ name: "Enter your pay", text: "Type Last monthly basic pay + DA. Add Total monthly pay if allowances are more than half of what you earn." },
			{ name: "Enter your service", text: "Put full years in Years of service and the rest in Extra months." },
			{ name: "Check the working", text: "Compare Years counted and Formula with your employer's calculation, and use Copy result to send it." },
		],
	},
	faqs: [
		{ question: "Why divide by 26 and not 30?", answer: "The law treats a month as 26 working days, leaving out four weekly days off. Fifteen days' pay is therefore 15/26 of a month, which is more than half." },
		{ question: "Can I get gratuity before 5 years?", answer: "Yes, on the end of a fixed-term contract of at least a year, or after death or disablement. A regular employee who resigns earlier has no clear right to it." },
		{ question: "Is gratuity calculated on basic or gross salary?", answer: "On basic pay plus dearness allowance. If those are below half of total pay, half of total pay is used for anyone leaving on or after 21 November 2025." },
		{ question: "Has the gratuity limit been raised to ₹25 lakh?", answer: "Only for central government employees, since January 2024. For the private sector the Labour Ministry still gives ₹20 lakh." },
		{ question: "How is 10 years and 6 months counted?", answer: "As 10 years. The extra part must be longer than six months to count." },
		{ question: "Is gratuity part of my CTC?", answer: "Many companies list about 4.81% of basic pay in the CTC, which is 15/26 of a month spread over twelve months. You receive it only when you leave and qualify." },
	],
	seoDescription: "Gratuity under the Code on Social Security: 15/26 formula, five-year and fixed-term rules, 50% wage test and ₹20 lakh cap. Shows the working, not legal advice.",
};
