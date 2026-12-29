import type { ManualToolContent } from "../../tool-manual-content";

// Written from GdprComplianceChecker.tsx and src/lib/privacy/policy-scan.ts. Articles: gdpr-info.eu (Regulation (EU) 2016/679).
export const content: ManualToolContent = {
	whatItIs: `Two helpers for a small company that has to deal with the GDPR: a checklist of 16 duties with the article behind each, and a scan that compares your privacy policy with Article 13. Neither can declare you compliant. They show where work is left.

## Why there is no scan of your website address

Pages that rate a site after you type its address can only see cookies and a few scripts. Most of the regulation is about things no scanner sees: who has access to the customer list, whether old applications are deleted, whether the newsletter company signed a contract. So the checklist asks you.

Give each point one of three answers: Done, Open or Does not apply. Points that do not apply are taken out of the count. At the end, Copy open points gives you a to-do list to paste into an email.

If you have an hour, start with these three:

- The list of what data you hold and why (Article 30). Every other point needs it.
- Contracts with your service providers (Article 28). Hosting, mail and payroll companies have a ready document that you accept online.
- A name for the emergency: who decides within 72 hours whether a breach has to be reported (Article 33).

## Scanning a privacy policy

Article 13 says what people must be told when you collect their data. Paste your policy in the second tab, and the page looks for 16 points: who you are, purposes, legal basis, recipients, storage time, each of the rights, and so on. Where it finds a sentence, it quotes it. Where it finds nothing, it says what belongs there.

The example policy has five short lines. It covers 8 of the 16 points. Missing are the rights to restriction, to object and to data portability, and the right to complain to a supervisory authority. Four more are marked "If it applies": a data protection officer, transfers outside the EU, withdrawal of consent, and automated decisions.

The search works on English words, not on meaning. "We never keep data longer than 30 days" and "We keep your data for as long as we like" both count as a sentence about storage time. Read each quotation and ask whether a stranger would understand it. If your policy exists in another language, the scan will find next to nothing.

## Who has to follow the GDPR

Every organisation in the European Union that handles personal data, whatever its size, and organisations elsewhere that offer goods or services to people in the EU or watch their behaviour there. A shop in Delhi that ships to France and shows prices in euros is included. The United Kingdom has its own version with nearly the same articles.

There are some reliefs for small firms. The duty to keep the Article 30 list is being limited to organisations with 1,000 people or more and to high-risk processing. The EU institutions agreed on this in late 2026, so check whether it already applies when you read this.

The page gives general information. For a binding answer, ask a lawyer. Many supervisory authorities also advise small businesses for free.`,
	features: [
		"16 duties with article numbers and a practical hint for each",
		"Count of finished points that leaves out what does not apply",
		"One click copies the open points as a list",
		"Finds the sentences of your policy that cover Article 13",
		"Separates points that are always required from those that depend on the case",
		"No upload: the policy text is read in your browser",
	],
	howToUse: {
		name: "How to work through a GDPR checklist",
		steps: [
			{ name: "Answer the points", text: "In the Checklist tab, choose Done, Open or Does not apply for each line." },
			{ name: "Take the list with you", text: "Press Copy open points and give each one a name and a date." },
			{ name: "Paste your policy", text: "Switch to Scan a privacy policy and paste the full text into Privacy policy." },
			{ name: "Check the quotations", text: "Start with Not found, then read whether each quoted sentence really says what is needed." },
		],
	},
	faqs: [
		{ question: "Is my website GDPR compliant?", answer: "No online tool can confirm that. This one shows which duties you have dealt with and which points are missing from your policy." },
		{ question: "Does the GDPR apply to very small businesses?", answer: "Yes. There is no lower limit, only some relief for documentation and for the data protection officer." },
		{ question: "What must a privacy policy contain?", answer: "Article 13 lists it: identity and contact, purposes with legal basis, recipients, transfers, storage time, rights, the right to complain, and automated decisions if there are any." },
		{ question: "Do I need a data protection officer?", answer: "Only if you are a public body, or if large-scale monitoring or sensitive data is your core business. National law can add further cases." },
		{ question: "How high are the fines?", answer: "Up to 20 million euros or 4% of worldwide annual turnover, whichever is higher, for the most serious infringements. Authorities must keep each fine proportionate." },
		{ question: "Does this cover the CCPA or India's DPDP Act?", answer: "No. They overlap with the GDPR, but they have their own notices, rights and deadlines." },
	],
	seoDescription: "Work through 16 GDPR duties with article numbers, and scan a privacy policy for the points of Article 13. A to-do list, not a certificate or legal advice.",
};
