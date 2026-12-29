import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Add up the marks you scored, divide by the total of the maximum marks, and multiply by 100. Enter one row per subject below and the percentage appears at once, for all subjects or for your best four, five or any other number.

## An example with a 50-mark paper

The rows on the page are a Class 10 result: English 86, Hindi 74, Mathematics 92, Science 68 and Social Science 81, each out of 100, plus Computer 45 out of 50.

The marks add up to 446 and the maximum to 550, so the overall figure is 81.09%. Averaging the six separate percentages would give 81.83%, which is too high, because the short computer paper would weigh as much as a full one.

## Best of five

Colleges and employers often count only some subjects. Choose Best 5 subjects and the page leaves out Science, the lowest score, and reports 378 out of 450, which is 84%. It compares percentages when it decides what to drop. Computer has the fewest marks but stays in, since 45 out of 50 is 90%.

Check the rule before you use the higher figure. Some universities always include the language paper or the subjects of the course, and then the best five here is not their best five. In that case delete the row that does not count and leave the choice on All subjects.

## What your board says

The CBSE stated in November 2023 that it does not calculate or announce an overall percentage and awards no division or distinction. If you took more than five subjects, the admitting college decides which ones to use. So the figure you work out is yours, and the form you are filling in decides how.

The page shows a division as a hint: first from 60, second from 45, third from 33. Those are common lines and not universal ones. Your marksheet or the board's rules are what count.

## Slips that change the result

- Typing the maximum as 100 for a paper with 80 theory and 20 internal marks. Either use one row with the total out of 100, or two rows of 80 and 20.
- Counting an additional subject that the form tells you to leave out.
- Rounding too early. Keep two decimals: 59.99% is not 60%.

A row without marks is ignored, so an empty line for a result that has not come in does not lower anything.`,
	features: [
		"Mixes papers with different maximum marks and weighs them correctly",
		"Picks the best subjects by percentage and names the ones it left out",
		"Skips rows that have no marks yet",
		"Names the subject when marks are above the maximum or below zero",
		"Shows the sum behind the percentage, ready to copy",
	],
	howToUse: {
		name: "How to turn your marks into a percentage",
		steps: [
			{ name: "Empty the example", text: "Press Clear all to get five blank rows out of 100." },
			{ name: "Type your marks", text: "Fill in Marks scored, and correct Out of where the paper was not out of 100." },
			{ name: "Choose what counts", text: "Set Count to All subjects or to the best few your form asks for." },
			{ name: "Take the result", text: "Copy result gives the total, the maximum and the percentage." },
		],
	},
	faqs: [
		{ question: "What is 450 out of 600 as a percentage?", answer: "75%. Divide 450 by 600 to get 0.75 and multiply by 100." },
		{ question: "Can I average the percentages of my subjects?", answer: "Only when every paper has the same maximum. Otherwise add the marks first, as the page does." },
		{ question: "Should I count the sixth subject?", answer: "Read the form. Many ask for the best five, others for five named subjects, and a few for everything on the marksheet." },
		{ question: "How do I enter practical and theory marks?", answer: "As one row with both added together, or as two rows with their own maximum. The answer is the same." },
		{ question: "Does it work for grades?", answer: "No, it needs marks. If your result is a CGPA, use the CGPA to percentage page and the rule of your own university." },
	],
	seoDescription: "Add your subject marks to get the total and percentage. Mix papers out of 100, 80 or 50, and count all subjects or only your best four or five.",
};
