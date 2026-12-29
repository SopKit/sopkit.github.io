import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage from "@/components/seo/HubPage";
import { pickTools } from "../pick-tools";

export const metadata: Metadata = constructPageMetadata({
	title: "Student Tools: Grades, Forms, Writing, Study | SopKit",
	description: "Calculators for attendance and CGPA, photo and PDF tools for admission forms, a word counter, a focus timer, typing tests and a resume checker.",
	pathname: "/student-tools",
});

const groups = [
	{
		heading: "Attendance and grades",
		blurb: "Plan with these. Your college has the final figure.",
		tools: pickTools(["75-attendance-calculator", "sgpa-calculator", "cgpa-calculator", "cgpa-to-percentage-calculator", "required-marks-calculator", "final-grade-calculator"]),
	},
	{
		heading: "Forms and documents",
		blurb: "For admission, scholarship and exam portals.",
		tools: pickTools(["form-image-size-checker", "passport-photo-maker", "compress-image-to-20kb", "jpg-to-pdf-exam-forms", "pdf-compressor-under-200kb", "document-scanner", "pdf-merger"]),
	},
	{
		heading: "Writing and studying",
		blurb: "From the first note to the finished assignment.",
		tools: pickTools(["online-notepad", "word-counter", "readability-score", "pomodoro-timer", "speech-to-text", "scientific-calculator"]),
	},
	{
		heading: "Typing tests and first jobs",
		blurb: "Practice for skill tests, and papers for an application.",
		tools: pickTools(["typing-speed-test", "hindi-typing-test", "resume-ats-score-checker", "cover-letter-generator", "internship-message-generator"]),
	},
];

export default function StudentToolsHub() {
	return (
		<HubPage
			title="Student Tools"
			description="What a semester usually needs: attendance and grade sums, files that fit an admission form, help with writing, and practice for typing tests."
			route="/student-tools"
			tools={groups.flatMap((group) => group.tools)}
			groups={groups}
			badge="Student tools"
			guideTitle="Use them at the right time"
			guidePoints={[
				"Check attendance after the first month, while a shortage can still be made up.",
				"Scan certificates once in good light and keep the originals. Make a small copy for each form from them, not from the last small copy.",
				"Look up the photo rule before you go to a studio. Some exam forms now take the photo live.",
				"Ask your department which word count applies. Many leave out the bibliography and the tables.",
			]}
			faqs={[
				{ question: "Are the grade calculators official?", answer: "No. They follow common formulas and show them. For a form or a transcript, use the figure your college certifies." },
				{ question: "Do my notes and documents stay private?", answer: "The tools on this page work in your browser. The notepad saves your notes on this device only, so they are gone if you clear the browser data." },
				{ question: "Do they work on a phone?", answer: "Yes. Practise for a typing test on a real keyboard, though, because the exam uses one." },
			]}
		/>
	);
}
