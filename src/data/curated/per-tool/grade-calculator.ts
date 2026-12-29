import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A weighted grade is each score multiplied by its weight, added up, and divided by the total weight. List your homework, quizzes, tests and projects with the weights from the syllabus, and the result shows your grade, its letter and how much each piece adds.

## Example: a course that is three quarters done

The page starts with homework at 92% (weight 20), quizzes of 84, 90 and 78 (weight 15), a midterm of 38 out of 50 (weight 25), a project at 95% (weight 15) and a final exam with no grade yet (weight 25).

The quizzes average 84% and the midterm is 76%. So the sum is 20 × 92 + 15 × 84 + 25 × 76 + 15 × 95 = 6,425. Only 75 of the 100 points of weight are graded, and 6,425 ÷ 75 = 85.67%, a B.

The empty final does not pull the grade down. Below the result you see where the course can still end: 64.25% with a zero on the final and 89.25% with a perfect score. An A at 93% is already out of reach in this example, which is worth knowing before exam week.

## What you can type as a grade

- A percent: 87 or 87.5%
- A fraction: 43/50
- A letter: B+ is read as 88.5%, the middle of its band
- Several scores: 84, 90, 78 are averaged with equal weight

To drop your lowest quiz, leave that score out. For quizzes with different point values, give each its own row or enter total points as a fraction.

## Weights do not have to be percentages

Only the proportions matter. Weights of 20, 30 and 50 give the same grade as 2, 3 and 5, and you can use credit hours or point values just as well.

If the weights do not come to 100, a note says what they total. Under 100 usually means a missing category. Over 100 often means extra credit, and the note then adds the grade you would have if the course still counts out of 100. With coursework at 85% for a weight of 100 and a bonus task at 100% for a weight of 5, that is 90% rather than 85.71%.

## Limits

The letter uses a common US plus and minus scale with 93 for an A and 90 for an A-. Your school may cut at other points, round differently or grade on a curve. If the online gradebook disagrees with this page, look for ungraded work that it counts as zero.`,
	features: [
		"Reads percentages, fractions, letters and lists of scores in the same box",
		"Leaves ungraded work out of the average instead of counting it as zero",
		"Shows the lowest and highest course grade still possible",
		"Breaks the grade down into the points each row adds",
		"Flags weights that do not total 100 and shows the extra credit reading when they go over",
	],
	howToUse: {
		name: "How to calculate a weighted grade",
		steps: [
			{ name: "List your work", text: "Put each category or assignment on its own row under Work. Add row gives you more space." },
			{ name: "Copy the weights", text: "Enter the weight of each row from your syllabus." },
			{ name: "Enter the grades", text: "Type a percent, fraction, letter or a list of scores. Leave Grade empty for work that is not marked yet." },
			{ name: "Read the panel", text: "Weighted grade is your average on graded work. The range below it shows where the course can still finish." },
		],
	},
	faqs: [
		{ question: "How do I calculate a weighted grade by hand?", answer: "Multiply each score by its weight, add the results and divide by the sum of the weights. For 80% at weight 40 and 90% at weight 60 that is (3,200 + 5,400) ÷ 100 = 86%." },
		{ question: "What if my weights only add up to 70%?", answer: "Then 30% of the course is either not graded yet or missing from your list. The grade shown is your average on the 70% you entered." },
		{ question: "How do I include extra credit?", answer: "If it raises one score, type that score above 100, such as 105. If it is a bonus category, add it as a row and use the extra credit figure in the note." },
		{ question: "Is a weighted grade the same as a weighted GPA?", answer: "No. This page averages scores inside one course. A weighted GPA averages whole courses and gives extra points to honors or AP classes." },
		{ question: "Which grade do I need on the rest?", answer: "This page shows only the possible range. The Final Grade Calculator works out the exact score you need on the final for each letter." },
	],
	seoDescription: "Add scores and weights to get your weighted grade and letter. Reads 87%, 43/50, B+ or a list of quiz scores, and leaves ungraded work out.",
};
