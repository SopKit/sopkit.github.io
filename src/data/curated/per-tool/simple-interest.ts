import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Simple interest is principal × rate × time ÷ 100. For ₹10,000 at 8% a year for 3 years, that is 10,000 × 8 × 3 ÷ 100 = ₹2,400, and the total to repay is ₹12,400. The interest is ₹800 every year, because it is always worked out on the original ₹10,000.

Any one of the four quantities can be the unknown. Set Find to Principal, Rate or Time and the page rearranges the formula:

- P = I × 100 ÷ (R × T)
- R = I × 100 ÷ (P × T)
- T = I × 100 ÷ (P × R)

The substituted numbers appear under Working, which is handy for checking homework line by line.

## Months and days

The rate is per year, so time has to be in years before it goes into the formula. This is the step most often missed. Nine months is 9 ÷ 12 = 0.75 years. Ninety days is 90 ÷ 365, so ₹10,000 at 8% for 90 days earns ₹197.26. Choose the unit beside the time box and the conversion is done for you.

Some loan contracts use a 360-day year. On those the 90-day interest would be ₹200, so read the terms if your figure is off by about 1.4%.

If a rate is quoted per month, as private lenders often do, multiply by 12 first. "2% a month" is 24% a year.

## Simple against compound

The last row shows the interest if it were added to the balance once a year. For the example that is ₹2,597.12, or ₹197.12 more. The gap comes from interest earned on earlier interest, so it is nothing in the first year and widens after that. For periods shorter than a year the order flips and yearly compounding gives slightly less, which surprises many people: six months at 8% is ₹400 simple and ₹392.30 compounded.

Real products that use the simple method include some short personal loans, late-payment interest on invoices and many bonds, which pay a fixed coupon without reinvesting it. Savings accounts, fixed deposits and credit cards compound. An EMI loan is neither: interest is charged on a balance that shrinks every month, so using this formula on the full amount would overstate it badly.`,
	features: [
		"Solves for interest, principal, rate or time",
		"Time in years, months or days on a 365-day year",
		"Shows the formula with your own numbers filled in",
		"Total repayable and interest per year",
		"Yearly compound interest on the same terms for comparison",
	],
	howToUse: {
		name: "How to calculate simple interest",
		steps: [
			{ name: "Choose the unknown", text: "Leave Find on Interest and total, or switch it to Principal, Rate or Time." },
			{ name: "Fill in the rest", text: "Type the values you know. The rate is always per year." },
			{ name: "Set the time unit", text: "Pick Years, Months or Days next to the time." },
			{ name: "Copy the working", text: "The line under Working shows each step with time converted to years." },
		],
	},
	faqs: [
		{ question: "What is the simple interest on ₹10,000 at 8% for 3 years?", answer: "₹2,400, which makes the total ₹12,400." },
		{ question: "How do I find the rate from the interest?", answer: "Multiply the interest by 100 and divide by principal × years. ₹1,500 on ₹5,000 over 4 years is 1,50,000 ÷ 20,000 = 7.5%." },
		{ question: "How long does money take to double at simple interest?", answer: "100 divided by the rate. At 8% it takes 12.5 years, against about 9 years when interest compounds yearly." },
		{ question: "How do I work out simple interest for 45 days?", answer: "Set the unit to Days and type 45. The time used is 45 ÷ 365 of a year." },
		{ question: "Is a flat-rate loan the same as simple interest?", answer: "The interest is calculated that way, on the full amount for the full term. But you repay every month, so the true yearly rate is much higher than the flat rate, often close to double." },
	],
	seoDescription: "Find simple interest, principal, rate or time from the other three. Takes years, months or days and shows the P × R × T ÷ 100 working with your numbers.",
};
