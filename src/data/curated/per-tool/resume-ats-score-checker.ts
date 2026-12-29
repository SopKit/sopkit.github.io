import type { ManualToolContent } from "../../tool-manual-content";

// Greenhouse facts: support.greenhouse.io articles 200989175 (unsuccessful parse)
// and its 2.5 MB parsing limit. Example run in the tool on 2026-12-29.
export const content: ManualToolContent = {
	whatItIs: `Upload your resume, paste the job advert, and see two things: which of the advert's terms your resume uses, and whether software can read the basics such as your email, headings and dates. PDF, Word (.docx) and plain text all work, and the file is read inside your browser.

There is no single ATS score to check. Applicant tracking systems are sold by many companies, each employer sets its own up differently, and applicants are not told how theirs was sorted. So this page does not invent one. It reports a count you can verify by reading the two lists yourself.

## Read the text box before anything else

After you choose a file, the box under it shows the words in the order they are stored. That order is the main thing a fancy layout breaks. In a test with a two-column PDF, the box began "SKILLS EXPERIENCE / Tally Marlow Foods 2021 - 2026 / Excel Cut close from 9 to 4 days": the columns had been read straight across. The same tool then reported that it could find no Experience heading, because the heading shared a line with another one.

A Word file showed a different fault. The name, email and phone sat in the page header, and the header did not come through, so the email check failed. Greenhouse, a widely used system, names tables, headers, footers and resumes saved as images among its reasons for a failed parse.

If a PDF is a scan, there is no text to read and the tool says so.

## A run with numbers

The advert asked for an accountant with Excel, month end close, GST returns, bank reconciliation, payroll, vendor payments, Tally or SAP, and Power BI. A one-page accountant's resume contained 8 of the 11 terms, or 73%. Missing were payments, SAP and Power BI. On readability it passed 9 of 10 checks; the failure was its length, 72 words.

The useful part is the missing list. SAP was an alternative to Tally, so it can be ignored. Power BI is worth adding only if the person has used it.

## How terms are matched

- Whole words only. JavaScript on your resume does not count as Java.
- Plurals and simple endings are treated as the same word: budget and budgets, managed and managing.
- About 75 common two and three-word terms, such as project management or month end close, count as one term, and a hyphen makes no difference.
- Short names such as SQL, C# and R are kept. Advert filler such as "dynamic team" or "must have" is not.
- Different words for one skill are not linked. If the advert says CRM and you wrote Salesforce, write both.

## What a high count does not mean

Every term can be present on a resume that a recruiter puts down after ten seconds. Pasting the advert in white text gets a full count here and annoys the person who later sees it. Use the list to notice real experience you forgot to mention, then put the word in the job where you used the skill.`,
	features: [
		"Reads PDF, .docx and .txt resumes without uploading them",
		"Shows the extracted text so you can spot mixed-up columns and lost headers",
		"Lists up to 30 terms from the advert as found or missing, most repeated first",
		"Tells Java from JavaScript and keeps short skill names such as SQL and C#",
		"Runs nine readability checks on text, and a tenth on the size of a file",
		"Detects scanned PDFs and icon fonts that software cannot read",
	],
	howToUse: {
		name: "How to check a resume against a job advert",
		steps: [
			{ name: "Add the resume", text: "Use Choose your resume, or paste into the box labelled Text software reads from it." },
			{ name: "Read the text", text: "Scan the box from top to bottom. Fix the original file if lines are mixed or your contact details are missing." },
			{ name: "Paste the duties and requirements", text: "Put them in the Job advert box and leave out the company's description of itself." },
			{ name: "Work through Not in your resume", text: "Add the terms that are true for you, next to the job where they apply." },
			{ name: "Clear the failed checks", text: "Can software read it? puts the failures first, each with the change to make." },
		],
	},
	faqs: [
		{ question: "Is this the score employers see?", answer: "No. Employers use different systems and applicants cannot see what those systems hold. The percentage here is only the share of the advert's terms that appear in your resume." },
		{ question: "What is a good percentage?", answer: "There is no pass mark. Read the missing terms instead: one missing licence the job requires matters more than ten missing adjectives." },
		{ question: "Is PDF or Word better for an ATS?", answer: "Either is fine when the text can be selected and runs in one column. Send the format the advert asks for, and check here that the text comes out in order." },
		{ question: "Why does it say no email address when mine is on the page?", answer: "It is probably in the page header or part of a picture. Move it into the first line of the body." },
		{ question: "Are two-column resumes always unreadable?", answer: "Not always; it depends on how the file stores its text. If the text box here shows the left column followed by the right one, this reader coped." },
		{ question: "Can it read a resume in another language?", answer: "Word matching works in any language with spaces between words, but the headings it looks for, and the filler it ignores, are English." },
	],
	seoDescription: "Compare your resume with a job advert, see which terms are missing, and view the text software reads from your PDF or Word file. No invented ATS score.",
};
