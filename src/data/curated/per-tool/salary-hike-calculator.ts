import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A 10% hike on ₹12,00,000 makes the new salary ₹13,20,000. That is ₹10,000 more a month before tax, but only about ₹6,100 more after it. The New salary tab does this sum for any percentage. The Hike percentage tab works the other way, from two salaries to the percentage between them.

## Why so little of that raise arrives

₹12,00,000 is just inside the zone where the new tax regime charges nothing: with the ₹75,000 standard deduction, salaries up to ₹12,75,000 are free of income tax. ₹13,20,000 is outside it. The tax goes from ₹0 to ₹46,800 a year, and that eats 39% of the raise.

The effect depends on where you start:

- ₹10,00,000 with 10% more: ₹8,333 a month before tax, and the same after it
- ₹12,00,000 with 30% more: ₹30,000 before tax, ₹21,095 after
- ₹20,00,000 with 10% more: ₹16,667 before tax, ₹12,658 after

So a raise that ends a little above ₹12.75 lakh is the least rewarding one. Right at the edge it can even cost money: from ₹12,75,000 to ₹13,00,000 you gain ₹25,000 and pay ₹26,000 in tax. The law caps the tax at the part of the income above the limit, but the 4% cess comes on top of that cap.

## The percentage between two offers

Hike % = (new salary − old salary) ÷ old salary × 100

From ₹50,000 to ₹58,000 a month the hike is 16%. Use the same kind of number on both sides. Companies quote CTC, which includes the employer's PF share, gratuity and perhaps a bonus, while many people remember only what reaches their bank. Comparing a new CTC with an old in-hand salary makes any offer look generous.

## Does one big jump beat steady raises?

The five-year table lets you test it. A 30% jump to ₹15,60,000 followed by 8% a year reaches ₹22,92,152 after five years. Staying at ₹12,00,000 with the same 8% a year reaches ₹17,63,194. The lead does not disappear, since both salaries grow at one pace.

Five raises of 8% add up to 46.9%, not 40%, because each one is taken on the salary before it. One 30% jump with no raises afterwards would therefore be overtaken in year four.

## How the tax is estimated

The calculator uses the 2026-27 rates of the new regime for someone whose whole income is this salary. Real payslips differ. PF, professional tax and gratuity come off first, and variable pay may arrive once a year. For an in-hand figure from an offer letter, the salary calculator takes those parts one by one.`,
	features: [
		"New salary from a hike percentage, for yearly or monthly amounts",
		"Hike percentage from an old and a new salary",
		"What the raise adds each month before and after income tax",
		"Pay cuts, with a minus sign",
		"Five-year table with and without the change",
	],
	howToUse: {
		name: "How to calculate a salary hike",
		steps: [
			{ name: "Pick a tab", text: "New salary if you know the percentage, Hike percentage if you know both salaries." },
			{ name: "Choose the period", text: "Set Amounts are to a year (CTC) or a month." },
			{ name: "Enter the numbers", text: "Type the Current salary and the Hike, or the Current salary and the New salary." },
			{ name: "Look ahead", text: "Change Raise in the years after to see the next five years in the table." },
		],
	},
	faqs: [
		{ question: "How do I calculate a 20% hike?", answer: "Multiply the salary by 1.2. ₹50,000 a month becomes ₹60,000." },
		{ question: "What is a good hike when changing jobs in India?", answer: "There is no standard figure. It depends on your skill, city and how underpaid you are now. Compare the offer with what others in the role earn, not only with your present salary." },
		{ question: "Does a hike apply to basic pay or to CTC?", answer: "Employers usually state it on CTC. How it is spread over basic, allowances and bonus is in the revision letter, and it affects your PF and take-home." },
		{ question: "Can a raise lower my take-home pay?", answer: "Rarely. A raise that ends just above ₹12,75,000 can leave you about ₹1,000 a year worse off, because of the cess. A new salary structure with a higher PF deduction can also lower it." },
		{ question: "Why is the after-tax figure different from my payslip?", answer: "Because only income tax is considered. PF, professional tax, insurance and old-regime deductions are not." },
	],
	seoDescription: "Find your new salary after a hike, or the hike percentage between two salaries. Shows the monthly gain before and after 2026-27 tax, and five years ahead.",
};
