import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `There is no single formula that turns a CGPA into a percentage: each university sets its own, and some refuse to convert at all. Pick the rule printed in your handbook or on your transcript, enter the CGPA, and the page gives the percentage and shows what the other common rules would have given.

## Three rules and who uses them

- CGPA × 9.5. The CBSE gave this for its Class 10 grade sheets during the years when it issued grades. NIT Delhi uses it too and prints the example 7.5 × 9.5 = 71.25%.
- (CGPA − 0.75) × 10. Visvesvaraya Technological University publishes this for students of its 2015, 2017 and 2018 schemes only.
- CGPA × 10. Many people assume it for a ten-point scale. Use it only if your regulations say so.

If yours is none of these, choose Another rule and type the two numbers: what to multiply by, and what to add or subtract afterwards.

## How far apart they are

A CGPA of 8.2 is 77.9% with the first rule, 74.5% with the VTU rule and 82% with the plain factor of ten. That is a gap of seven and a half points for the same student. A job form that asks for 75% would accept two of the three. This is why a formula copied from a website, or from a friend at another college, is not safe to put on an application.

## CBSE today

The 9.5 factor belongs to the years when the board printed grades instead of marks. Class 10 went back to marks with the 2018 exam. A notice of November 2023 adds that the board does not work out an overall percentage, division or distinction, and that the college or employer decides which subjects to count. If your marksheet shows marks, add those up instead of using a CGPA rule.

## The other direction

Switch Convert to Percentage to CGPA when a form wants grade points and you only have marks. The page turns the same rule round: 75% is 7.89 with the 9.5 rule. Some combinations leave the scale. With 9.5, a mark of 100% would be a CGPA above 10, and the page tells you instead of printing it.

## On a form

Write the CGPA together with the converted figure and name the rule. Attach the conversion certificate if your university issues one, because an employer or a foreign university will normally trust that document and not your own sum.`,
	features: [
		"Offers the rules of CBSE's grade years and NIT Delhi, of VTU, and the plain factor of ten, each with who uses it",
		"Takes any other rule as a multiplier plus an amount to add or subtract",
		"Compares all three published rules for the grade you typed",
		"Works backwards from a percentage to a CGPA",
		"Stops at values outside 0 to 10 or 0 to 100 and says why",
	],
	howToUse: {
		name: "How to convert a CGPA with the right rule",
		steps: [
			{ name: "Find the rule", text: "Look at the back of your transcript or in the academic regulations of your university." },
			{ name: "Enter the grade", text: "Type it in CGPA (10-point scale)." },
			{ name: "Choose the rule", text: "Pick it under Conversion rule, or take Another rule and fill in Multiply CGPA by and Then add." },
			{ name: "Copy the result", text: "Copy result includes the rule, so the reader can check it." },
		],
	},
	faqs: [
		{ question: "Is CGPA × 9.5 correct for every university?", answer: "No. It is right for the boards and institutes that adopted it. Others have published different rules or none." },
		{ question: "What is 8.5 CGPA as a percentage?", answer: "80.75% with the 9.5 rule, 77.5% with VTU's and 85% with a factor of ten. Only your own university can say which one is meant." },
		{ question: "How is 60% written as a CGPA?", answer: "6.32 with the 9.5 rule, 6.75 with VTU's and 6 with the factor of ten." },
		{ question: "Can I use it for a 4.0 GPA?", answer: "No, it expects a ten-point scale. The GPA to 4.0 scale converter on this site handles the American scale." },
		{ question: "My university has no formula. What now?", answer: "Give the CGPA as it stands and say that no official conversion exists. Many forms have a field for the grading scale." },
	],
	seoDescription: "Convert CGPA to percentage with your own university's rule: 9.5, VTU's minus 0.75, or any other. See how the rules differ, or work back to a CGPA.",
};
