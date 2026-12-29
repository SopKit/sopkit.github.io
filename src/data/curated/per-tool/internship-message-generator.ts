import type { ManualToolContent } from "../../tool-manual-content";

// LinkedIn note limits: linkedin.com/help/linkedin/answer/a6239760
export const content: ManualToolContent = {
	whatItIs: `Write a short message asking for an internship: a first email or direct message, a LinkedIn invitation note of 200 characters or fewer, or a follow-up a week later. You supply who you are, one thing you made, and what you want. The tool sets it in the order a busy person reads: who, proof, request.

## The three versions side by side

With the built-in example, the LinkedIn note comes out at 178 characters:

"Hi Arjun, I'm Neha Verma, a third-year CS student at NIT Patna. I built an Android bus tracker used by my hostel. Are you taking Android interns this summer? Happy to send my CV."

The email has room for a reason and a link. It explains that Neha is writing because of a post about showing bus arrivals offline, points to the project, and asks for ten minutes or a small task. The follow-up is shorter than either. It repeats the project in one line and says that a one-line no is fine, which makes it easier to answer.

## Fitting the LinkedIn limit

LinkedIn gives free accounts 200 characters for a note and up to five personalised notes a month; Premium members get 300. When your details run long, the tool first drops the offer to send a CV and then your course, keeping the project and the question. If it is still too long, the counter shows by how much. Shorten the project line first.

## Making the one line count

The box that starts with "I..." decides whether you get a reply. Put something the reader can picture:

- "redesigned my college fest site, which took 1,100 bookings" says what, where and how much.
- "am passionate about design and a quick learner" says nothing they can check, and the tool will tell you so.

No project yet? Spend an evening making something tiny about the company: test their sign-up and write down three problems, or rebuild one chart from their report. Then that is your line.

## Who to write to

Small company: a founder, or whoever leads the team you want. Larger one: a team lead or a recent intern, who can tell you how people got in. Use a first name, and check its spelling. If the company has an application form, fill that in as well, since a friendly reply may still end with "please apply on the site".

## Two habits that get messages ignored

Sending the same paragraph to fifty people is visible from the first line, so change the reason and the project for each one. Asking "any openings?" with nothing else gives the reader all the work. Name the kind of internship and the months you are free.`,
	features: [
		"Email, LinkedIn note and one-week follow-up from the same answers",
		"Trims the LinkedIn note step by step to stay within 200 characters",
		"Subject lines that name the internship, the dates and you",
		"Asks for something small: ten minutes, or a task to try",
		"Picks up words like passionate and quick learner and asks for a fact",
	],
	howToUse: {
		name: "How to message a company about an internship",
		steps: [
			{ name: "Choose the kind of message", text: "Email or DM for a full message, LinkedIn note for an invitation, Follow-up if a week has passed." },
			{ name: "Say who it is for", text: "Enter their first name, the company and why you are writing to them." },
			{ name: "Describe yourself", text: "Add your course, the kind of internship, the dates and one thing you made or did." },
			{ name: "Check the length", text: "For a note, keep the counter at 200 or below." },
			{ name: "Copy it", text: "Remove the subject line if you paste the email version into a chat." },
		],
	},
	faqs: [
		{ question: "How long should an internship email be?", answer: "Short enough to read on a phone without scrolling much, which is about 80 to 120 words. The example email is in that range." },
		{ question: "When should I follow up?", answer: "After about a week, once. If that gets no answer, write to someone else at the company instead of a third time." },
		{ question: "Should I attach my CV to the first email?", answer: "Yes, as a PDF with your name in the file name. In a LinkedIn note, offer it, because notes cannot carry files." },
		{ question: "Is it all right to ask for an unpaid internship?", answer: "Ask about the work and the dates, and let them raise pay. Many countries require interns who do real work to be paid, so do not offer to work for nothing in writing." },
		{ question: "What if I have no experience at all?", answer: "Use a class project, a volunteer job or something you made for the message. One finished small thing beats a list of courses." },
	],
	seoDescription: "Ask for an internship by email, LinkedIn note or follow-up. The note is trimmed to LinkedIn's 200 characters and built around one thing you made.",
};
