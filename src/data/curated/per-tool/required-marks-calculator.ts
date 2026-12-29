import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `With 20 out of 30 in internals and a 70-mark paper, you need 55 marks in the final to finish the subject at 75%. Enter your own internals, the size of the paper and the percentage you want, and this page gives the marks to aim for, rounded up to a whole mark.

## How it is worked out

Add the two maximums to get the total for the subject, take your target percentage of that total, and subtract what you already have. In the example the total is 100, 75% of it is 75, and 75 − 20 = 55. That is 78.57% of the paper, which is higher than the target because the internals were below it.

A table underneath repeats the sum for 33, 35, 40, 50, 60, 75, 80 and 90%. With the same internals, 40% overall takes 20 of 70 in the final and 60% takes 40. A 90% finish is still possible, but only with a full 70.

## Reading the three outcomes

- A number of marks: the target can be reached. Half marks are rounded up, so 42.5 is shown as 43.
- Already reached: your internals alone cover it.
- Out of reach: even a full paper falls short. The panel then shows the highest percentage you can still get.

## The rule this sum cannot see

Many boards and universities ask for a separate minimum in the written paper as well as in the total. If yours wants 35% in the theory paper, a 70-mark paper needs 25 marks even when the overall pass needs fewer. Compare the answer here with that figure and aim for the larger one. Your board or university prints the rule in its exam regulations.

## Before you type

- Use marks as they count in the final total. If internals out of 50 are scaled down to 20, enter the scaled marks out of 20.
- For a subject with no internals, put 0 in both internal boxes.
- Credits and other subjects play no part. For an average across subjects, work on one subject at a time.
- Grace marks and moderation are decided after the exam, so leave a margin of a few marks.`,
	features: [
		"Gives the whole marks needed in the final paper and what share of the paper that is",
		"Compares eight common targets, from 33% to 90%, in one table",
		"Tells you when a target is already safe or can no longer be reached",
		"Works for any marking pattern, such as 20 + 80, 30 + 70, 40 + 60 or theory only",
		"Refuses internals above their maximum instead of returning a wrong number",
	],
	howToUse: {
		name: "How to find the marks you need",
		steps: [
			{ name: "Enter your internals", text: "Fill in Internal marks scored and Internal marks out of, as they count in the final total." },
			{ name: "Enter the paper size", text: "Put the maximum of the written paper in Final exam out of." },
			{ name: "Set the target", text: "Type the overall percentage you want in Target for the subject (%)." },
			{ name: "Check your board's minimum", text: "Compare the marks shown with the separate pass mark for the paper, if there is one." },
		],
	},
	faqs: [
		{ question: "How many marks do I need out of 80 to pass?", answer: "For 33% overall with a 20-mark internal, the total must be 33. If you have 12 in internals you need 21 in the paper. Check whether your board also sets a minimum for the paper itself." },
		{ question: "What if my practical marks are separate?", answer: "Add them to the internals if they count in the same total. If the practical has its own pass rule, check that part on its own." },
		{ question: "Why is the exam percentage higher than my target?", answer: "Because your internals are below the target, the paper has to make up the difference. If they were above it, the percentage for the paper would be lower than the target." },
		{ question: "Can I use it for a semester with two internal tests?", answer: "Yes. Add the marks that count, after any best-of-two rule, and add their maximums the same way." },
		{ question: "Does it work for weights given in percent?", answer: "Yes. Treat a 40% internal and 60% final as marks out of 40 and out of 60, and convert your score to that size first." },
	],
	seoDescription: "Find the marks you need in the final exam from your internals, the paper's maximum and a target percentage, with a table from 33% to 90%.",
};
