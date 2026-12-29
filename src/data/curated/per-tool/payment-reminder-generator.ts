import type { ManualToolContent } from "../../tool-manual-content";

// UK late payment interest: gov.uk/late-commercial-payments-interest-debt-recovery
export const content: ManualToolContent = {
	whatItIs: `Type the invoice number, amount and due date, and this page writes a payment reminder whose tone fits how late the payment is. You can send it as an email with a subject line or as a WhatsApp or text message.

## How the tone is chosen

Leave Reminder on Choose from the due date and the days decide:

- Not due yet: asks whether everything is in order, so a missing order number turns up early.
- Due today: one sentence and a thank you.
- 1 to 7 days late: assumes the payment crossed with your message.
- 8 to 21 days late: asks who is holding it up.
- 22 to 45 days late: asks for payment or a date within three working days.
- More than 45 days late: a final notice with a seven-day limit.

You can pick any stage by hand. Do that if you have not written before, because the second and later versions refer to earlier messages, and a client who never got one will be puzzled.

## A second reminder, 12 days late

"I wrote earlier about invoice INV-204 for the menu redesign. The $1,450 is now 12 days late. Is something wrong with the invoice, or is it waiting for someone's approval? If you tell me who has it, I can write to them directly. Otherwise please reply with a payment date."

It asks a question that has an answer. "Just following up" does not, and it is easy to leave for tomorrow.

## Adding interest

Enter a yearly rate and the third and final emails state the interest to date. The sum is simple interest: amount, times the rate, divided by 365, times the days late. At 8% on $1,450 for 12 days that is $3.81, which makes $1,453.81.

Charge it only if your contract says you can or your law gives you the right. Between businesses in the UK, statutory interest is 8% above the Bank of England base rate, and there are fixed recovery costs on top that this page does not add. Consumers are treated differently.

## The final notice

The box "If it is not paid I will..." appears here. Name one step you are truly ready to take, such as stopping work, passing the invoice to a collection agency or filing a small claim. An empty threat costs you the next one. Never mention police, prison or telling others about the debt; in many countries that is illegal, and the page warns you if you type it.

The last paragraph offers to discuss paying in parts. Clients who are short of cash often go silent out of embarrassment, and this gives them something to say.

## Before you chase

Check that the invoice went to the right address, had the purchase order number and showed your bank details. A surprising share of late payments are invoices that nobody could approve. Phone after the second email: a two-minute call finds the reason faster than another message.`,
	features: [
		"Six stages, from a note before the due date to a final notice",
		"Counts the days late and uses them in the text",
		"Works out simple late interest and the new balance",
		"Short WhatsApp version of every stage",
		"Offers part payment in the final email",
		"Warns about threats that can break debt collection law",
	],
	howToUse: {
		name: "How to write a payment reminder",
		steps: [
			{ name: "Pick the channel", text: "Email gives a subject and full text; WhatsApp or text gives a few lines." },
			{ name: "Enter the invoice", text: "Client's first name, Invoice number, Due date and Amount are the ones that matter." },
			{ name: "Check the stage", text: "The page shows which version it chose. Change Reminder if you have not written before." },
			{ name: "Add a payment link", text: "A client who can pay from the message does not have to look for the invoice." },
			{ name: "Send it and note the date", text: "Attach the invoice again. You will need the dates if this goes further." },
		],
	},
	faqs: [
		{ question: "How soon after the due date should I send a reminder?", answer: "The next working day is normal and not rude. A short message a few days before the date prevents more late payments than anything sent after it." },
		{ question: "How do I ask without sounding pushy?", answer: "State the invoice, the amount and the date, then ask one question. Apologising for asking makes a routine message feel awkward." },
		{ question: "Can I add a late fee that is not in the contract?", answer: "Usually not. Some countries give businesses a legal right to interest on late payment, as the UK does; elsewhere you need it in the agreement." },
		{ question: "Is a WhatsApp reminder good enough as proof?", answer: "It can help show that you asked, but keep the formal steps on email. Send the final notice by email in any case." },
		{ question: "What if the client disputes the invoice?", answer: "Ask which part, in writing, and request payment of the rest. The firm version of the email already says this." },
		{ question: "Does this page send anything?", answer: "No. It produces text for you to copy, and it does not remind you or the client later." },
	],
	seoDescription: "Write an invoice payment reminder for email or WhatsApp, from a note before the due date to a final notice, with days late and interest worked out.",
};
