import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `An 8.5 CGPA on India's 10-point scale is 3.40 on the US 4.0 scale by simple division (8.5 ÷ 10 × 4), and 3.75 on a chart that the US evaluation agency ECE showed in 2016. No official formula exists, so this converter gives both figures, says which method each one comes from, and can also work course by course from your credits and grade points.

## The linear method: CGPA ÷ 10 × 4

This is plain scaling. A CGPA of 7.2 becomes 2.88 and 9.1 becomes 3.64. It is easy to check and easy to explain on a form.

Its weakness is that it treats the two scales as if every step matched. In the University Grants Commission guidelines an 8 is described as Very Good, yet dividing turns it into 3.2, only a little above a US B. A 4.0 would need a perfect 10 in every course, while a US student gets 4.0 for a plain A. Strong Indian grades therefore tend to look weaker than they are.

## The ECE chart

Educational Credential Evaluators (ECE) presented a CGPA table at the TAICEP conference in September 2016. It gives 4.00 for any CGPA of 9.0 or more, then takes off 0.05 for every 0.1 below that: 3.50 at 8.0, 3.00 at 7.0, 2.50 at 6.0 and 2.00 at 5.0, where the chart ends. The converter uses those values, fills in the few steps the chart skips on the same line, and shows no ECE figure below 5.0.

ECE called this chart a shortcut and recommended converting each course first. Its practice today may differ from a slide shown in 2016.

## Course by course

The second tab does what evaluators describe: turn every grade into US points, multiply by credits, add up and divide by total credits. The example on the screen has five courses and 16 credits, with grade points 8, 9, 7, 6 and 10. The 10-point average is 7.94. The three answers are:

- 3.18 by dividing the average by 10 and multiplying by 4
- 3.41 when an 8 counts as an AB (3.5) and a 6 as a BC (2.5)
- 3.63 when an 8 counts as an A (4.0) and a 6 as a B (3.0)

ECE's slide allows either reading of an 8 and a 6, so both totals are shown. The gap of almost half a grade point comes from the policy, not from the marks.

## Percentages and other scales

Set the grade scale to Percentage and 75% gives 3.00 by the linear method. You also see the US letter that two published tables give to a single mark. They do not agree: 65% is an A on ECE's 2016 slide and a B in training slides from World Education Services (WES) dated November 2018.

"Another scale" takes any scale where the highest number is best, so 4.2 out of 5 gives 3.36. It does not suit German grades, where 1.0 is the top.

## What WES and universities do instead

WES does not run your CGPA through a formula. Its course-by-course report gives each subject a US grade and credit value and averages those, and it publishes no single CGPA rule. Universities make their own decision too. Stanford, Ohio State and Arizona State tell applicants to enter the GPA on the scale printed on the transcript and not to convert it.

Treat the numbers here as a rough guide for shortlisting programmes or for a form that accepts nothing above 4.0.

## Mistakes that change the result

- Turning the CGPA into a percentage first. That adds a second approximation, and the CGPA to percentage rule differs between Indian universities.
- Forgetting failed or repeated papers. An evaluator working from individual marksheets may count attempts that your final CGPA leaves out.
- Writing "GPA 3.75" with no explanation. Write "CGPA 8.5/10 (about 3.75/4.0, self-calculated, ECE 2016 chart)". The copy button includes the method for this reason.`,
	features: [
		"Shows the linear result and the ECE 2016 chart side by side for any CGPA out of 10",
		"Converts course by course from credits and grade points, with both readings ECE allows for an 8 and a 6",
		"Accepts percentages and any other scale where the highest number is best",
		"Shows how ECE and WES tables grade one percentage mark, with the date of each table",
		"Includes a quick table from CGPA 10 down to 4 for both methods",
		"Copies the result together with the name of the method",
	],
	howToUse: {
		name: "How to convert a CGPA to a 4.0 GPA",
		steps: [
			{ name: "Pick a tab", text: "Use Overall grade for one CGPA or percentage. Use Course by course if you have your marksheets at hand." },
			{ name: "Set the grade scale", text: "Leave Grade scale on CGPA out of 10, or choose Percentage or Another scale and enter the highest grade." },
			{ name: "Enter the grade", text: "Type the figure exactly as printed on your transcript in Your CGPA. For courses, fill in Credits and Grade point in each row." },
			{ name: "Read both methods", text: "Linear is plain arithmetic. ECE chart, 2016 is a published table. Decide which one your form or programme would accept." },
			{ name: "Copy it with the method", text: "Press Copy result with method and paste the line where you explain the conversion." },
		],
	},
	faqs: [
		{ question: "What is an 8 CGPA in GPA out of 4?", answer: "It is 3.20 by dividing by 10 and multiplying by 4, and 3.50 on ECE's 2016 chart. A course-by-course evaluation can land on either side of 3.50, because it depends on your separate grades and credits." },
		{ question: "What CGPA equals a 3.0 GPA?", answer: "A CGPA of 7.5 gives 3.00 by the linear method, and 7.0 gives 3.00 on the ECE chart. Ohio State's Graduate School, for example, asks for at least 3.0, so if you sit between the two readings, ask the programme how it treats Indian transcripts." },
		{ question: "How does WES convert CGPA to GPA?", answer: "It converts each course to a US grade and credit value and averages those. It publishes no formula that turns one CGPA into a GPA, so no website can tell you your WES result in advance." },
		{ question: "Should I convert my CGPA on a US application form?", answer: "Usually not. Enter the CGPA as printed and set the scale to 10 when the form has a scale field. Convert only if the field refuses numbers above 4.0 or the programme asks for it." },
		{ question: "Is a 9 CGPA a 4.0 GPA?", answer: "On the ECE chart, yes: every CGPA from 9.0 up is 4.00. By simple division it is 3.60." },
		{ question: "How do I convert 60 percent to GPA?", answer: "The linear method gives 2.40. Letter tables are kinder: 60% in one course is an A on ECE's 2016 slide and a B in the WES slides from 2018, because 60% usually stands for a First Class in India." },
		{ question: "Why is there no ECE result for a CGPA below 5?", answer: "The chart stops at 5.0. For lower averages use the course by course tab, where a grade point of 4 counts as a D and a fail as 0." },
	],
	seoDescription: "Convert a 10-point CGPA to a US 4.0 GPA two ways, linear and ECE's 2016 chart, or course by course with credits. An estimate, not a WES evaluation.",
};
