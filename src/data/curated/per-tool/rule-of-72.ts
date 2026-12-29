import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Divide 72 by a yearly growth rate and you get roughly how many years the money takes to double. At 7% that is 72 ÷ 7 = 10.29 years. The exact time is 10.24, so the shortcut is off by about two weeks.

It works backwards as well. To double your money in 10 years you need about 7.2% a year, and the exact answer is 7.18%. The Rate needed tab does this.

## Where it is accurate and where it is not

The rule fits best around 8%, where the exact answer is 9.01 years against 9 by the rule. Away from there it drifts:

- 2%: the rule says 36 years, the truth is 35.
- 18%: the rule says 4 years, the truth is 4.19.
- 36%, which some credit cards charge: the rule says 2 years, the truth is 2.25.

So at low rates the rule is a little pessimistic, and at high rates it promises too much. After the 2 years it gives for 36%, a balance of 100 has only reached 185. The table on the page lists the error for common rates and adds yours.

## Why 72

The exact time is ln 2 ÷ ln(1 + rate), and ln 2 is 0.693. For tiny rates that makes 69.3 the right number to divide. Yearly compounding pushes it up, and near 8% the best value is almost exactly 72. It is also easy to divide in your head, since 2, 3, 4, 6, 8, 9 and 12 all go into it. For interest that compounds daily or continuously, 69 or 70 is closer.

## Uses beyond investing

Anything that grows by a steady percentage obeys it. At 6% inflation prices double in about 12 years, which also means cash loses half its buying power in that time. A debt at 24% with no payments doubles in three. A city growing 2% a year has twice as many people in 35.

For tripling, divide 114 instead, and for quadrupling 144. The second is no accident: four times is two doublings.

The one condition is that growth stays in. A fixed deposit that pays its interest out every quarter never doubles, whatever its rate. Fees and tax count too, so use the rate after them. A fund returning 9% with 1% in costs doubles in 9 years, not 8.`,
	features: [
		"Doubling time by the rule and by the exact formula, side by side",
		"Rate needed to double in a given number of years",
		"Shows what 100 has really become after the time the rule gives",
		"Error table for rates from 2% to 36%, with your own rate added",
		"Takes any rate from 0.1% to 100%, and any time from half a year to 200 years",
	],
	howToUse: {
		name: "How to use the rule of 72",
		steps: [
			{ name: "Enter a rate", text: "On Years to double, type the yearly percentage after fees." },
			{ name: "Compare the two answers", text: "The large figure is 72 divided by your rate. Exact time is under it." },
			{ name: "Turn it round", text: "Open Rate needed and type how many years you have." },
		],
	},
	faqs: [
		{ question: "How long does it take to double money at 7%?", answer: "10.29 years by the rule and 10.24 exactly, if the growth is reinvested every year." },
		{ question: "Is it the rule of 70 or the rule of 72?", answer: "Both are in use. 70 is closer for rates around 2%, such as inflation or population growth, and 72 is closer for returns between about 6% and 10%." },
		{ question: "Does the rule work for monthly compounding?", answer: "Approximately. 8% compounded monthly is really 8.30% a year, so the money doubles in 8.69 years, slightly before the 9 the rule gives." },
		{ question: "How many years to triple my money?", answer: "Divide 114 by the rate. At 8% that is about 14.3 years." },
		{ question: "Can I use it for a loan I am paying off?", answer: "No. It describes a balance nobody pays into or takes from. With regular payments the debt shrinks instead of doubling." },
	],
	seoDescription: "Divide 72 by a rate to see how long money takes to double, next to the exact time and the size of the error. Also finds the rate for a set number of years.",
};
