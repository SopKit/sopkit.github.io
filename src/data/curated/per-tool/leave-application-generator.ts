import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Choose the dates and a reason, add the names, and this page writes a leave application for the office, a school or a college. The letter updates as you type, and you can change any sentence in it before you copy or print it.

## One form, several kinds of letter

The Office tab writes to the manager and has a line for the colleague who covers your work. The College tab writes to the head of department and mentions your course. The School tab assumes that a parent is writing. With the sample names it produces:

- To The Principal, St Mary's School, Pune
- Subject: Application for sick leave on 31 December 2026
- My child Rohan Rao studies in Class 6, Section B. Rohan Rao will not be able to come to school on 31 December 2026 because of illness.
- The missed classwork will be completed at home.

It repeats the child's name so that no he or she is needed. Untick A parent is writing for the child if the pupil signs.

## Asking before, explaining after

Enter dates that lie before the date of the application and the wording turns round. For 20 to 22 December in a letter of 30 December the same child was absent from school for 3 days, and the last request reads: please excuse the absence and treat these days as leave. Many ready-made samples get this wrong and ask for permission for a day that is over.

## How many days is that

The page counts the first and the last day. Monday to Wednesday is 3 days, and Friday to Monday is 4, weekend included. Your office may count working days only, so for a longer leave compare the number with the rule in your handbook and change it in the text if needed.

## Say less about the reason

One clause is enough: because I am unwell, because there is a wedding in my family. A manager needs to know how long and who takes over. Details of an illness belong in a medical certificate if your workplace asks for one. With In my own words you write the part after because, for example: I have a visa interview in Mumbai.

## Paper or email

Letter on paper has the date, the addressee, a subject and space for the signature. Email with a subject line drops the address block and puts the subject first, so you can cut it into the subject box. For the same day, send a short message or call as well. An application that nobody has opened does not tell the team that you are away.`,
	features: [
		"Separate wording for office, school and college",
		"Parent's letter for a child, without he or she",
		"Switches to the past tense when the days are over",
		"Counts calendar days and rejects an end before the start",
		"Eight reasons, one of them in your own words",
		"Letter or email form, both open to editing",
		"Prints the letter alone, without the web page around it",
	],
	howToUse: {
		name: "How to write a leave application",
		steps: [
			{ name: "Pick Office, School or College", text: "This changes the greeting, the fields and the sentences." },
			{ name: "Set the dates and the reason", text: "First day of leave and Last day of leave are the same for a single day." },
			{ name: "Fill in the names", text: "Whatever you leave empty stays in square brackets in the letter, and the list under it says what is missing." },
			{ name: "Send or print", text: "Copy the email version, or press Print or PDF and sign the paper." },
		],
	},
	faqs: [
		{ question: "How do I write a sick leave application for one day?", answer: "Set both dates to that day and keep Illness as the reason. The letter then asks for this day, not for these days." },
		{ question: "Who should a school leave application be addressed to?", answer: "The principal or the class teacher, whichever the school diary says. Type the post or the name in Addressed to." },
		{ question: "Can I apply after I was absent?", answer: "Yes. Enter the past dates and today's date for the application, and it becomes a request to excuse the absence." },
		{ question: "Do I have to give the exact reason?", answer: "Usually a general one will do, such as a family function. Some leave types need proof, and your handbook or contract says which." },
		{ question: "Why is the date written as December 31, 2026?", answer: "The order follows the language setting of your browser. Set to British or Indian English it writes 31 December 2026, and you can also change it in the text." },
		{ question: "Will the site keep my letter?", answer: "No. Copy, save or print it before you close the page." },
	],
	seoDescription: "Write a leave application for office, school or college from your dates and reason, before or after the absence. Edit it, then copy as email or print to PDF.",
};
