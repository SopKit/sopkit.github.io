import type { ManualToolContent } from "../../tool-manual-content";

// Written from BreachNotificationGenerator.tsx and src/lib/privacy/breach-notice.ts. GDPR Art. 33 and 34: gdpr-info.eu. DPDP Rules 2025, rule 7 (G.S.R. 846(E)): meity.gov.in.
// CERT-In 6 hours: Directions of 28 April 2022, cert-in.org.in
export const content: ManualToolContent = {
	whatItIs: `Fill in what you know about a data breach and get a draft notice with the points the law asks for: to a European supervisory authority, to the people affected, to India's Data Protection Board, or to your own staff. Enter the time you noticed the breach, and the page shows when the 72 hours end.

## First the clock, then the text

Under Article 33 of the GDPR, a breach has to be reported within 72 hours of becoming aware of it. Nights, weekends and holidays count. In the example, somebody noticed the breach on 29 December 2026 at 09:15, so the time is up on 1 January 2027 at 09:15.

You do not need all the answers by then. The regulation lets you report what you know and send the rest later. A report that arrives after 72 hours must give the reason, and there is a field for that.

No report is needed if a risk to people is unlikely, for example when a lost laptop was properly encrypted. Write that decision down with your reasons, because the authority can ask for it.

## Who has to be told what

- The authority: what happened, roughly how many people and records, a contact, likely consequences, measures taken. These are the points of Article 33(3), and the draft names the letter for each.
- The people affected: only when the risk for them is high, but then without undue delay and in plain words. Tell them what they can do now, such as changing a password or distrusting a certain kind of message.
- Staff: what they may say, and where to send questions.

## India

Rule 7 of the DPDP Rules 2025 goes further than the European law. Every affected person must be told, and so must the Data Protection Board, whatever the risk. The Board gets a first description without delay and a detailed report within 72 hours. The rule applies from May 2027, 18 months after publication.

Something else applies in India today: many cyber incidents have to be reported to CERT-In within 6 hours of noticing them. That report uses CERT-In's own form and is not written here.

## No invented comfort

Many templates state that "leading security experts have been engaged" or that "there is no evidence of misuse". If that is not true, the sentence becomes a second problem. This page writes nothing you did not enter. Whatever is missing stays in the text as a gap in square brackets, and the gaps are listed above the draft. With the example loaded, one is left: whether and how the people were told.

Describe facts, not guesses. "A list of 1,611 orders was copied" is better than "some data may have been affected". Do not blame a person by name.

## After the draft

Most authorities have an online form. Use the draft to fill it in. If you operate in several EU countries, the authority at your main establishment is normally the one to contact. Contracts with customers, insurers and, for payment cards, the card schemes can set shorter deadlines. The notice is a draft and not legal advice. With a large or sensitive breach, call a lawyer on the first day.`,
	features: [
		"Five drafts: two for the GDPR, two for India's DPDP Rules, one for staff",
		"Works out the end of the 72 hours from the time you enter",
		"Asks only the questions that the chosen notice needs",
		"Leaves gaps visible and lists them",
		"Names the article or rule behind each section",
		"Loaded example that shows a finished notice",
	],
	howToUse: {
		name: "How to write a data breach notice",
		steps: [
			{ name: "Choose the notice", text: "Pick the recipient under Notice. The line below says when it is due." },
			{ name: "Enter the time", text: "Fill in When you became aware of it to see the deadline." },
			{ name: "Write the facts", text: "Complete the fields you can answer now. Leave the rest empty." },
			{ name: "Close the gaps", text: "Go through the list above the draft, then use Copy or Download." },
		],
	},
	faqs: [
		{ question: "When does the 72-hour period start?", answer: "When you are reasonably certain that personal data was affected, not when the attack took place. A short first investigation is accepted, a week of waiting is not." },
		{ question: "Do I have to report every breach?", answer: "Under the GDPR only if a risk to people is not unlikely, though you must record all of them. India's rule has no such exception." },
		{ question: "Must I tell my customers?", answer: "In the EU, if the breach is likely to bring them a high risk. The authority can also order you to do it." },
		{ question: "What if I miss the deadline?", answer: "Report anyway, as soon as you can, and give the reason. Silence is judged more harshly than a late report." },
		{ question: "Does it cover US state laws?", answer: "No. Each state has its own rules on deadlines and content, so use the attorney general's website of the states where your customers live." },
		{ question: "Is what I type here sent anywhere?", answer: "No. The draft is put together in the page and is lost when you close it, so download it before you leave." },
	],
	seoDescription: "Draft a data breach notice under GDPR Articles 33 and 34 or India's DPDP rule 7, and see when the 72 hours end. Gaps stay visible. A draft, not legal advice.",
};
