import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Your SGPA is the total of credits × grade point for the semester's courses, divided by the credits you took. Type both numbers for each course and the result, the credit points and the credit total update at once.

## A full example

The page opens with the sample from the UGC guidelines on the 10-point scale. Six courses with 3, 4, 3, 3, 3 and 4 credits earned grade points of 8, 7, 6, 10, 5 and 6.

- 3 × 8 = 24
- 4 × 7 = 28
- 3 × 6 = 18
- 3 × 10 = 30
- 3 × 5 = 15
- 4 × 6 = 24

That makes 139 credit points over 20 credits, and 139 ÷ 20 = 6.95.

## If your result shows letters only

UGC pairs the letters with points like this: O is 10, A+ is 9, A is 8, B+ is 7, B is 6, C is 5, P is 4, and F or absent is 0. Universities are free to choose their own set. Some use S for the top grade, and some have half steps such as 8.5. That is why the grade point column takes any number from 0 to 10 rather than a fixed list of letters. Your marksheet or academic regulations should print the table.

## Which course matters most

The weight is the credit, not the difficulty. In the sample, raising the 4-credit course from 6 to 8 adds 8 credit points and takes the SGPA from 6.95 to 7.35. The same two-point jump in a 1-credit lab would add 2 credit points. Before an exam week, the credits column is the quickest guide to where an extra hour pays.

## Points to check

- Labs often carry 1, 1.5 or 2 credits. Decimals are accepted.
- Keep a failed course in the list with 0 as its grade point. Its credits still count in the divisor.
- Leave out courses that show credits as 0 or are marked audit, mandatory non-credit or satisfactory.
- Marks out of 100 are not grade points. Dividing marks by 10 is right only if your university says it grades that way.`,
	features: [
		"Takes any grade point from 0 to 10, including half points",
		"Accepts half and one-and-a-half credit labs",
		"Shows credit points and credits, so you can match the lines on your marksheet",
		"Lists the UGC letters and their points under the table",
		"Ignores empty rows and names the course that has a wrong entry",
	],
	howToUse: {
		name: "How to calculate SGPA",
		steps: [
			{ name: "Start clean", text: "Clear all removes the sample and leaves five empty rows." },
			{ name: "Enter each course", text: "Fill in Credits and Grade pt. The course name is optional." },
			{ name: "Match the row count", text: "Add course gives more rows, and the bin icon removes one." },
			{ name: "Check against the marksheet", text: "Compare the credit points and credits under the SGPA with the totals your university printed." },
		],
	},
	faqs: [
		{ question: "What is the formula for SGPA?", answer: "SGPA = Σ(credits × grade point) ÷ Σ credits, taken over the courses of one semester." },
		{ question: "How do I calculate SGPA from marks?", answer: "Turn each mark into a grade point with your university's table first, for example 80 to 89 as 9 if that is what your table says. Then enter the points here with the credits." },
		{ question: "Is SGPA the same as percentage divided by 10?", answer: "No. Two students with the same percentage can have different SGPAs, because marks are grouped into grades and weighted by credits." },
		{ question: "Does an absent paper count?", answer: "In the UGC table absent has a grade point of 0, the same as a fail. Enter 0 and keep the credits in the list." },
		{ question: "What do I do with the SGPA next?", answer: "Open the CGPA tab and enter it with the semester's total credits to update your overall average. The credit total is shown under your SGPA." },
	],
	seoDescription: "Enter credits and grade points for each course to get your semester SGPA, with the credit points shown. Takes half credits and half grade points.",
};
