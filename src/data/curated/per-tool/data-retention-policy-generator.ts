import type { ManualToolContent } from "../../tool-manual-content";

// Written from DataRetentionPolicyGenerator.tsx and src/lib/privacy/retention.ts, which lists the source of every legal period.
export const content: ManualToolContent = {
	whatItIs: `Choose a country, change the rows that do not fit, and copy a data retention policy that says what you keep, for how long and why. Legal minimum periods for India, the UK and the United States are filled in with their source. Everything that is your own decision stands in square brackets until you settle it.

## Two kinds of periods

A tax office tells you how long to keep invoices. Nobody tells you how long to keep a support email. Many templates mix the two and give invented reasons, for example that patient files must be kept for ten years "under HIPAA". HIPAA sets no such period for medical records: the states do. This page keeps the two apart.

Periods set by law or by a tax authority:

- India: 8 financial years for a company's books (Companies Act, section 128), 7 tax years for income tax books (Income-tax Rules 2026, rule 46), 72 months for GST records (CGST Act, section 36), 180 days for system logs (CERT-In directions of 2022).
- United Kingdom: 6 years for company accounting records, 3 years for PAYE records.
- United States: 3 years for most records behind a tax return, 4 for employment taxes, 3 for payroll under federal wage law.
- European Union: each member state has its own period for invoices, so the draft leaves that open.

Suggestions for you to change: 90 days after an account is closed, 24 months for support mail, 6 months for rejected applications, 14 months for website statistics, 30 days for backups.

## A first draft in two minutes

With India selected, the name "Example Shop Pvt Ltd" and Asha Menon as the person responsible, the draft has 11 rows. The page then lists 6 places to fill in: the date and the five suggested periods. Type "90 days" without the brackets, and that place disappears from the list. When the line reads "No open places", the text is complete.

## India's new rule for logs

The DPDP Rules 2025 ask organisations to keep personal data, the related traffic data and logs of the processing for at least one year. This part takes effect 18 months after publication, in May 2027. It is in the Indian schedule with that date.

## Making the policy true

A policy that nobody follows is worse than none, because it documents that you knew. For each row, write down where the data lives and what deletes it: a setting in the mail system, a job on the server, an entry in somebody's calendar. Include backups and the copies held by service providers. When a lawsuit or a tax audit begins, the deletion has to stop, and section 6 of the draft says who gives that order.

The result is a draft. Banks, insurers, schools and clinics have further rules, and contracts with customers can set longer periods. Let somebody who knows your law read it before you sign.`,
	features: [
		"Legal periods for India, the UK and the US with the section or authority",
		"Your own decisions stay in brackets and are listed until settled",
		"Rows can be edited, added and removed",
		"Extra row for patient records, without false HIPAA periods",
		"Sections for deletion, legal hold, requests and review",
		"Copy or download as plain text",
	],
	howToUse: {
		name: "How to write a data retention policy",
		steps: [
			{ name: "Set the country", text: "Choose Country first, since a change reloads the rows. Then enter Name and Person responsible." },
			{ name: "Go through the schedule", text: "Remove what you do not hold and press Add a row for what is missing." },
			{ name: "Decide the brackets", text: "Replace each value in square brackets under Kept for with your own period." },
			{ name: "Copy the draft", text: "When no open places are left, use Copy or Download and have it reviewed." },
		],
	},
	faqs: [
		{ question: "How long must a company in India keep its accounts?", answer: "Eight financial years before the current one under section 128 of the Companies Act. For GST the period is 72 months from the due date of the annual return." },
		{ question: "How long can I keep customer data under the GDPR?", answer: "The regulation names no number. You may keep it as long as the purpose requires, and you have to be able to explain that period." },
		{ question: "What does HIPAA say about medical records?", answer: "It requires six years for HIPAA policies and documentation. How long patient records are kept is decided by state law." },
		{ question: "Do backups count?", answer: "Yes. Data that was deleted from the system but sits in a backup is still held by you, so give backups a period as well." },
		{ question: "Must a small business have such a policy?", answer: "A written document is rarely required by name, but the GDPR expects storage limits and proof of them. A one-page schedule is the easiest way to show both." },
	],
	seoDescription: "Draft a data retention policy with legal periods for India, the UK and the US and their sources. Your own decisions stay in brackets. A draft, not legal advice.",
};
