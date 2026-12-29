import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `To find the score you need on a final exam, take the course grade you want, subtract what your current work already earns, and divide by the weight of the final. With 88% now, a target of 90% and a final worth 25%, you need 96%. This calculator does that sum for a single current grade, for a list of weighted categories or for a points-based course, and it shows the score needed for every letter grade at once.

## The formula

Score needed = (target − current grade × (100% − final weight)) ÷ final weight.

For the example above, 88 × 75% = 66 points are already earned. The target needs 90, so 24 points must come from the final. The final carries 25 points, and 24 ÷ 25 = 96%. The result panel prints these steps with your own numbers, so you can check them against your syllabus.

The same course gives a useful table. An A at 93% would take 108%, which is marked Over 100%. A B at 83% takes 68%. A D at 63% is marked Guaranteed, because a zero on the final still leaves 66%.

## When the final is not a separate slice

Many courses do not give the final its own weight. Two other rules are built in under "How the final counts".

- It counts as a test. The final joins the tests you have already taken and moves the test average. Say your grade is 85%, tests are half the grade, and three tests average 80%. To finish with 87% the test average has to reach 84%, so the final must be 96%. If the final counts as two tests, 90% is enough.
- It can replace your lowest test. The final keeps its own weight and also takes the place of your worst test if it beats it. With tests of 60, 80 and 100 worth 30%, a final worth 20% and a grade of 86.25% before it, a 90 on the final gives 90% for the course. Below 60 the final replaces nothing.

If the final only replaces a test and has no weight of its own, enter 0 as its weight.

## Categories that are not finished yet

The Categories tab is for a syllabus with homework, quizzes, a midterm and so on. Leave the grade empty for anything not graded yet. The current grade is then the average of graded work only, which is how a course grade before the final is normally read.

Ungraded work still matters for the final, so the calculator assumes it will match your current average unless you type a different expectation. It also gives a second answer: the average you would need across everything still open, final included. That number is often the more useful one when a project is due in the same week.

A category can hold one grade or several scores separated by commas, such as 84, 90, 90. They count equally. If your teacher drops the lowest quiz, leave that score out.

## Weights that do not add up to 100

If the weights total 95% or 110%, a message says so. Scaling keeps each category's share and stretches or shrinks the total to 100%. Using the weights as entered treats anything over 100% as extra credit, and anything missing as work that earns nothing. A total under 100% usually means a category was left out, so check the syllabus first.

## Letters, rounding and limits

Letter grades follow a common US plus and minus scale: 93 for an A, 90 for an A-, 87 for a B+ and so on. Schools set their own cutoffs, so open "Change the letter grade scale" and copy yours.

A letter target means its cutoff. A letter as your current grade is less exact, since a B+ covers everything from 87 up to 90. The tool uses the middle and shows the range of answers across the band. Type the percentage if you know it.

Needed scores are rounded up to one decimal and course grades are rounded down to two, so a displayed 90% is never really 89.99%. If your teacher rounds 89.5 up to 90, tick the box and the example above drops from 96% to 94%.

- The calculator cannot know about a curve, attendance rules or a minimum score on the final. Some courses fail anyone below a set mark on the exam, whatever the average.
- Check whether your online gradebook leaves ungraded work out or counts it as zero. If it counts zeros, the grade it shows is too low to use here.

For an average of finished work with no final to plan for, SopKit's Weighted Grade Calculator is quicker. For Indian marks with internals and a pass mark, use the Required Marks Calculator.`,
	features: [
		"Works from one current grade, a list of weighted categories, or total points",
		"Lists the final exam score needed for every letter grade, marked guaranteed, possible or over 100%",
		"Handles a final that counts as one or more tests, or that replaces your lowest test",
		"Reads percentages, fractions such as 43/50, letter grades and comma-separated scores",
		"Shows the average needed across all ungraded work as well as on the final alone",
		"Letter cutoffs can be edited, with an option for teachers who round 89.5 up to 90",
		"Prints the working with your own numbers so it can be checked by hand",
	],
	howToUse: {
		name: "How to find the score you need on your final",
		steps: [
			{ name: "Pick the tab that fits your course", text: "Use Target for one current grade, Categories for a weighted syllabus, Points for a total-points course, or What if to test a score on the final." },
			{ name: "Enter your current grade", text: "Type a percent, a fraction or a letter in Current grade. In Categories, fill in the weight and grade of each row and leave ungraded rows empty." },
			{ name: "Say how the final counts", text: "Choose from How the final counts, then enter Weight of the final (%) from your syllabus." },
			{ name: "Set the grade you want", text: "Type 90 or a letter such as A- in Grade you want. Tick the rounding box if your teacher rounds course grades." },
			{ name: "Read the result and the table", text: "The panel gives the score needed and the working. The table below gives the score for each letter, including the ones already safe or out of reach." },
		],
	},
	faqs: [
		{ question: "What do I need on my final to get an A?", answer: "Multiply your current grade by the share of the course before the final, subtract that from the A cutoff, and divide by the final's weight. With 90% now, a 93% cutoff and a 20% final, you need 105%, so an A would take extra credit." },
		{ question: "How much can a final worth 20% change my grade?", answer: "It moves the course grade by one fifth of the gap between your final score and your current grade. From 88%, a perfect final gives 90.4% and a zero gives 70.4%." },
		{ question: "Can I fail the final and still pass the class?", answer: "Often, if your grade before it is high enough. Look at the row for the lowest passing letter: if it says Guaranteed, even a zero keeps you above that line. Check that your course has no separate minimum on the exam itself." },
		{ question: "What does a needed score over 100% mean?", answer: "The target is out of reach with the final alone. The result shows the best course grade a perfect final would give, and only extra credit or a curve can add more." },
		{ question: "Should my current grade include the final?", answer: "No. Use the grade from everything before the final. If your gradebook already counts the final as a zero, use the Categories tab and enter the other categories yourself." },
		{ question: "How do I work it out in a points-based class?", answer: "Multiply the total course points by your target percentage and subtract the points you have. With 680 of 800 points and a 200-point final, 80% needs 800 points in total, so 120 on the final." },
		{ question: "What if my weights do not add up to 100%?", answer: "Choose whether to scale them to 100% or use them as entered. Entered as they are, anything above 100% works as extra credit and anything missing earns nothing." },
	],
	seoDescription: "Find the score you need on your final from your current grade, weighted categories or points, with a table for every letter grade and the working shown.",
};
