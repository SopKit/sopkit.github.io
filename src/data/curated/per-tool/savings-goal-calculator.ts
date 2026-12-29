import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `To save $20,000 in two years when you already have $2,000, put away $714.98 a month at 4% interest. Without any interest it would be $750. Those two answers show what decides a short goal: time and deposits do nearly all the work, and the rate does little.

Have a fixed amount to spare instead of a fixed date? Open How long it takes. At $500 a month the same goal takes 2 years 10 months.

## Reading the result

The rows under the answer divide the final balance into three sources. In the example they are $2,000 you had, $17,160 of new deposits and $840 of interest. If the interest row looks large for a goal only a few years away, check the rate you typed. A savings account does not turn a small deposit into a large goal.

## Which rate to enter

Use the yearly rate of the account where the money will sit. For a date you cannot move, such as a tuition bill or a house deposit, that normally means a savings account or a term deposit. Entering 10% because shares have returned that in the past makes the deposit look comfortably small, and leaves you short if markets fall in the final year. For cash at home or a free current account, leave the box empty.

If your bank quotes an annual percentage yield, the result will be a hair optimistic, since interest here is added monthly at one twelfth of the rate you enter.

## When the monthly figure is too high

Moving the date usually helps most. Given three years instead of two, the deposit in the example falls from $714.98 to $464.77. You can also lower the goal, or start with more. Every $100 added at the start takes about $4.34 off each of the 24 deposits.

Prices move too. If the goal is something you will buy in five years, enter what it will cost then, not what it costs today. The inflation calculator gives you that number.

The model assumes each deposit is made at the end of the month and none is skipped. Tax on interest is left out, so in a taxable account you may need slightly more.`,
	features: [
		"Two directions: the deposit for a date, or the date for a deposit",
		"Counts what you have already saved and the interest it earns",
		"Balance split into starting money, deposits and interest",
		"Yearly progress table to check yourself against",
		"Tells you when the goal is already covered or cannot be reached",
	],
	howToUse: {
		name: "How to plan a savings goal",
		steps: [
			{ name: "Pick the question", text: "Choose How much a month if you have a deadline, or How long it takes if you have a budget." },
			{ name: "Enter the goal", text: "Fill in Savings goal and Saved already." },
			{ name: "Add time or money", text: "Type Months until you need it, or Deposit each month, depending on the tab." },
			{ name: "Set the interest", text: "Enter the yearly rate of your account. Leave it empty if the money earns nothing." },
		],
	},
	faqs: [
		{ question: "How much should I save a month to have $10,000 in a year?", answer: "$833.33 with no interest and nothing saved so far, or $818.17 at 4%." },
		{ question: "Does it include interest on money I already have?", answer: "Yes. Your starting amount grows at the same rate until the end date, and only the rest has to come from deposits." },
		{ question: "Can I use it for investments?", answer: "You can enter an expected return, but the result assumes it arrives evenly. For money at risk, try a lower rate as well and see whether the plan still works." },
		{ question: "Why does it say Never or Over 100 years?", answer: "Never means there is no deposit and nothing else makes the savings grow. Over 100 years means the deposit is too small to close the gap in that time. Raise the deposit or lower the goal." },
		{ question: "Should I save weekly or monthly?", answer: "The end result is almost the same. For a weekly plan, multiply the monthly figure by 12 and divide by 52: $714.98 a month is $165.00 a week." },
	],
	seoDescription: "Find the monthly deposit for a savings goal, or how long a fixed deposit takes, with interest on what you have already saved. Deposits at month end.",
};
