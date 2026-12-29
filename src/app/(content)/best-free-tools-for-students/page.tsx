import type { Metadata } from "next";
import { constructPageMetadata } from "@/seo/metadata";
import GuidePage from "../guide-page";

export const metadata: Metadata = constructPageMetadata({
	title: "Best Free Tools for Students in 2026",
	description: "Attendance, CGPA, final exam marks, exam form photos and assignments: the free page for each student job, and the rule to check with your college first.",
	pathname: "/best-free-tools-for-students",
});

export default function Page() {
	return (
		<GuidePage
			slug="best-free-tools-for-students"
			name="Best Free Tools for Students (2026)"
			lead="One free page for each job that comes up in a semester, from the attendance count to the exam form, with the official rule to check before you trust a result."
			opening={[
				"A calculator is only as right as the rule behind it, and student rules differ: one university converts CGPA with a factor of 9.5, another with 10, a third not at all. So every section here starts with what to look up, then names the page.",
			]}
			sections={[
				{
					heading: "Attendance",
					paragraphs: [
						"Look up: the minimum of your college, often 75%, and whether it counts per subject or over all subjects.",
						"The [75% attendance calculator](/75-attendance-calculator) takes the classes you attended and the classes held. It shows how many you can still miss, or how many you must attend in a row to get back above the line. Example: with 30 of 44 classes you are at 68.2%, and you need the next 12 classes without a gap to reach 75%.",
					],
				},
				{
					heading: "Grades",
					paragraphs: [
						"Look up: the credits of each subject and the conversion rule in your ordinance or on your mark sheet.",
						"[SGPA](/sgpa-calculator) covers one semester and [CGPA](/cgpa-calculator) all of them. Use [CGPA to percentage](/cgpa-to-percentage-calculator) only with the formula of your own university. If it does not publish one, leave the percentage field empty or write CGPA, whichever the form allows.",
						"Before an exam, the [final grade calculator](/final-grade-calculator) shows the marks you need for the grade you want.",
					],
				},
				{
					heading: "Photo and signature for an exam form",
					paragraphs: [
						"Look up: the information bulletin of this year. The limits change, and a page from last year can cost you the application.",
					],
					items: [
						"[SSC](/ssc-photo-resizer): the photo is now taken live in the form. You upload only a signature of 10 to 20 KB.",
						"[UPSC](/upsc-photo-resizer): the photo has 20 to 200 KB, and the signature file shows three signatures one below the other.",
						"[NEET](/neet-photo-resizer) and [JEE Main](/jee-photo-resizer): photo of 10 to 200 KB, signature of 10 to 100 KB.",
						"[JPG to PDF for exam forms](/jpg-to-pdf-exam-forms): certificates as one PDF within the usual KB range.",
					],
					after: ["These files stay on your device while they are changed, which matters for a face and a signature."],
				},
				{
					heading: "Assignments",
					items: [
						"[Word counter](/word-counter): check the limit before you submit, and ask whether references count.",
						"[Case converter](/case-converter): a heading typed in capitals becomes normal text.",
						"[Image to PDF](/image-to-pdf): photos of handwritten pages in one file, in the right order.",
						"[Text to handwriting](/text-to-handwriting): typed text on lined paper in a handwriting font, for posters and notes. If the teacher asked for handwritten work, write it by hand.",
					],
				},
				{
					heading: "Studying",
					paragraphs: [
						"The [Pomodoro timer](/pomodoro-timer) alternates 25 minutes of work with short breaks. [Speech to Text](/speech-to-text) writes down a recorded lecture of up to an hour on your own computer; ask the teacher before you record. The [online notepad](/online-notepad) keeps your notes in the browser of one device, so download anything you want to keep.",
					],
				},
			]}
			faqs={[
				{ question: "Will an exam portal accept a photo made with these tools?", answer: "The file will have the size and format in the notice we read, and each page names that notice. Whether the picture is accepted also depends on the face, the background and the date, so read the photo rules of your exam as well." },
				{ question: "Is 75% attendance the rule everywhere?", answer: "No. Many universities use it, some allow less with a medical certificate, and some departments ask for more. Your ordinance or handbook decides." },
				{ question: "Do the pages work on a phone?", answer: "Yes, and without an app or an account. For a long recording or a large PDF, use a computer: a phone is slower and can run out of memory." },
			]}
		/>
	);
}
