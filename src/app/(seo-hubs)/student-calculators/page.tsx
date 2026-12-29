import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage from "@/components/seo/HubPage";
import { pickTools } from "../pick-tools";

export const metadata: Metadata = constructPageMetadata({
	title: "Student Calculators: Attendance, CGPA, Marks | SopKit",
	description: "Work out how many classes you can miss, your SGPA and CGPA by credits, CGPA to percentage, a US 4.0 GPA and the marks you need in the final paper.",
	pathname: "/student-calculators",
});

const groups = [
	{
		heading: "Attendance",
		blurb: "How many classes you can still miss, or must attend.",
		tools: pickTools(["75-attendance-calculator"]),
	},
	{
		heading: "SGPA, CGPA and conversions",
		blurb: "Averages are weighted by credits. Conversions follow the rule you choose.",
		tools: pickTools(["sgpa-calculator", "cgpa-calculator", "cgpa-to-percentage-calculator", "gpa-to-4-scale-converter"]),
	},
	{
		heading: "Marks and grades",
		blurb: "Where you stand, and what the last paper has to bring.",
		tools: pickTools(["required-marks-calculator", "final-grade-calculator", "grade-calculator", "marks-to-percentage-calculator", "percentage-calculator"]),
	},
];

export default function StudentCalculatorsHub() {
	return (
		<HubPage
			title="Student Calculators"
			description="Attendance, grade points and marks for Indian colleges, with the formula shown so that you can compare it with the one in your own regulations."
			route="/student-calculators"
			tools={groups.flatMap((group) => group.tools)}
			groups={groups}
			badge="Student calculators"
			guideTitle="Planning a semester"
			guidePoints={[
				"Count attendance per subject. An average of 80% can hide one subject at 60%.",
				"Read your college ordinance for the attendance rule. 75% is common, but the limit and the way a shortage is excused differ.",
				"Enter credits when you work out a CGPA. A plain average of SGPAs is right only if every semester has the same credits.",
				"Find the marks you need for each paper before the exams start, then give the time to the paper where it changes the result.",
			]}
			faqs={[
				{ question: "How many classes can I miss at 75%?", answer: "Divide the classes you attended by 0.75 and take away the classes held so far, then round down. With 60 attended out of 70 held, 60 ÷ 0.75 = 80, so you can miss the next 10." },
				{ question: "How is CGPA worked out from SGPA?", answer: "Multiply each SGPA by the credits of that semester, add the results and divide by all credits. Semesters of 20 credits at 8.0 and 24 credits at 7.0 give (160 + 168) ÷ 44 = 7.45." },
				{ question: "Which formula turns CGPA into a percentage?", answer: "The one your university publishes. The calculator has × 9.5, × 10 and (CGPA − 0.75) × 10, which VTU uses for its 2015 to 2018 schemes. For any other rule, type the multiplier and the number to add or subtract." },
			]}
		/>
	);
}
