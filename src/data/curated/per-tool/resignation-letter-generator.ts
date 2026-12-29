import type { ManualToolContent } from "../../tool-manual-content";

// UK notice: gov.uk/handing-in-your-notice/giving-notice and acas.org.uk/resignation.
export const content: ManualToolContent = {
	whatItIs: `A resignation letter needs three facts: that you are leaving, your last working day, and your name. Fill in the boxes and the letter is written around them, with the last day worked out from your notice period. Everything else, from the reason to the thanks, is optional and drops out cleanly when you leave it blank.

## Three ways of leaving

The tabs change what the letter has to say.

- Full notice states your notice period and last day. If you pick a date that is too soon, a warning gives the number of days you are short.
- Leave early asks to be released before your notice ends, says how many days away the date is, and invites your manager to name an earlier or later one. It is worded as a request because it is one.
- Today says you are leaving at once and offers to agree in writing how the unworked notice will be settled.

## Example

Asha Rao, a senior accountant at Marlow Foods with 30 days' notice, wrote on 29 December 2026. The tool set her last day to 28 January 2027 and produced: "I am resigning from my position as Senior Accountant at Marlow Foods. My notice period is 30 days, and my last working day will be 28 January 2027." When she tried 10 January instead, the page warned that she was 18 days short.

Notice is counted from the day after the letter. A period in months ends on the same date of a later month, or on the last day when that month is shorter, so one month from 31 January ends on 28 February. Your contract may count differently, for example to the end of a calendar month. If it does, type the last day yourself.

## What to leave out

Complaints, pay disputes and stories about colleagues belong in a separate conversation. The letter goes on your file, and the person who reads it years later may be checking a reference. Do not mention a reason is a normal choice, and it is the setting the form starts with.

One exception: if you are resigning because of how you have been treated, get advice before you send anything. The wording and the timing can affect a later claim.

## Before you press send

Read the notice clause in your contract, and check whether it asks for a signed letter or accepts email. In the UK, someone who has worked for an employer for more than a month must give at least one week, and the contract can ask for more. Elsewhere the contract or local law decides.

Save personal files, payslips and contacts you are entitled to keep before you tell anyone, because some companies close accounts the same day. Then speak to your manager, and send the letter straight after.`,
	features: [
		"Works out the last working day from notice in days, weeks or months",
		"Warns when the date you pick is shorter than your notice, and by how much",
		"Separate wording for full notice, an early release request and leaving today",
		"Email version with a subject line, or a letter with addresses for printing",
		"Asks for written confirmation of your last day, final pay and unused leave",
		"Marks anything still missing in square brackets and lists it under the letter",
	],
	howToUse: {
		name: "How to write a resignation letter",
		steps: [
			{ name: "Pick how you are leaving", text: "Choose Full notice, Leave early or Today." },
			{ name: "Enter names", text: "Fill in your name, job title, company and manager's name as you would say it to them." },
			{ name: "Set the notice", text: "Type the notice period from your contract and check the last working day it gives." },
			{ name: "Add optional lines", text: "Give a reason, something you are grateful for, or the first thing to hand over, or skip all three." },
			{ name: "Edit and send", text: "Change the text in the box, then use Copy for an email or Print or PDF for paper." },
		],
	},
	faqs: [
		{ question: "Do I have to say why I am resigning?", answer: "Usually not. The letter reads normally without a reason, and you can tell your manager in person if you want to." },
		{ question: "Can I resign by email?", answer: "Often, yes, but check your contract, since some ask for a signed letter. Either way, ask for a written reply that confirms your last day." },
		{ question: "Does notice start on the day I hand in the letter?", answer: "This tool counts from the day after. Contracts vary, so treat the date as a proposal until your employer confirms it." },
		{ question: "Can my employer refuse a resignation?", answer: "As a rule they cannot make you stay, but they can hold you to the notice you agreed. An early date needs their consent." },
		{ question: "What if I made a mistake in the date after sending it?", answer: "Send a short correction the same day, quoting both dates, and ask for confirmation of the right one." },
	],
	seoDescription: "Write a resignation letter with the last working day worked out from your notice period, for full notice, an early release request or leaving today.",
};
