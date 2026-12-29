import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This cover letter builder works from pairs. On one side you copy a requirement from the job advert; on the other you write what you did that proves it. The tool arranges two or three of those pairs into a one-page letter with an opening, a reason for choosing the company and a close. It fills in a structure with your words. It is not AI, and it will not write achievements for you.

## Why pairs

A hiring manager reads a cover letter with one question: has this person done what we need? A paragraph that begins "You ask for SQL and dashboard work" and continues with a report you rebuilt answers that in two lines. A paragraph about enthusiasm does not, and it could be sent to any company.

Here is a pair from the built-in example, a reporting analyst applying to a retailer:

- The advert asks for: someone who can explain numbers to store managers.
- What you did: ran the monthly call where shop managers went through their own waste figures, and wrote the one-page guide they still use.

In the letter it becomes: "You also want someone who can explain numbers to store managers. I ran the monthly call where shop managers went through their own waste figures, and wrote the one-page guide they still use."

## The sentence about the company

The box labelled "I want this company because..." is the hardest to fill, and it is fine to leave it empty. A reason only counts if it would be false for a competitor: a product you use, a dataset they publish, a decision they explained in public. "Because of its reputation for innovation" fails that test, so the tool never adds a line of that sort by itself.

## Phrases it will point out

Under the draft you get a note when the text contains stock phrases such as passionate, team player, quick learner, results-driven or proven track record. They are not banned. Each one is a place where a fact would do more, and the fact is usually something you already know. You also get a note when the letter passes 400 words.

## If you have no work experience

Coursework, a society you ran, a shop job or a site you built can all sit in the "What you did" box. Say what it was, how big it was and what changed. "I kept the accounts for a 60-member film club and closed the year with no missing receipts" is evidence of bookkeeping.

## When not to bother

If the application form says a letter is optional and you have nothing to add to your CV, a short note is better than a padded page. Where a letter is required, address it to a person if the advert names one; the tool otherwise writes to the hiring team at the company.`,
	features: [
		"Turns up to three requirement-and-proof pairs into paragraphs",
		"Greets the hiring manager by name, or the company's hiring team if you have no name",
		"Leaves out the reason, the source or the start date when you skip them",
		"Points out stock phrases and letters longer than 400 words",
		"The draft stays editable and is not overwritten once you change it",
		"Prints the letter on its own, without the web page around it",
	],
	howToUse: {
		name: "How to build a cover letter from a job advert",
		steps: [
			{ name: "Describe the job", text: "Enter the job title and company, plus the hiring manager and where you saw the advert if you know them." },
			{ name: "Fill in the pairs", text: "Copy the two requirements that matter most into The advert asks for, and answer each under What you did." },
			{ name: "Add yourself", text: "Give your name, contact details and one line that starts with I am." },
			{ name: "Read the notes under the draft", text: "Replace any stock phrases it lists and fill anything still shown in square brackets." },
			{ name: "Copy or print", text: "Use Copy, Save .txt or Print or PDF. Paste into your own document if you need a letterhead." },
		],
	},
	faqs: [
		{ question: "How long should a cover letter be?", answer: "Three or four short paragraphs, on one page. Two strong pairs normally come to 150 to 250 words." },
		{ question: "Can I send the same letter to several companies?", answer: "The parts about you can stay. Change the requirements, the company name and the reason each time, because those are what a reader checks first." },
		{ question: "Who do I address it to if there is no name?", answer: "Leave the hiring manager box empty and the letter opens with the company's hiring team. That is safer than guessing a name or writing Dear Sir." },
		{ question: "Should I mention a gap or a missing requirement?", answer: "Only if it is the first thing they will notice. One plain sentence is enough, followed by the closest thing you have done." },
		{ question: "Will employers know it came from a template?", answer: "The order of the paragraphs is common to most good letters. What gives a template away is wording anyone could use, so the example text must go and yours must replace it." },
	],
	seoDescription: "Match each thing the job advert asks for with something you did, and get a one-page cover letter in your own words. Flags stock phrases. No AI text.",
};
