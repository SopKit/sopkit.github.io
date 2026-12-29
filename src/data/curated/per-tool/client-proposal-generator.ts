import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `List the work with a price beside each line, add your deposit and dates, and get a one-page proposal a client can say yes to. The page adds up the lines, the tax and the deposit, so the numbers in the text always match.

## Start from what they told you

The first section is headed "What you need", and it is the reason a proposal gets read. Fill the box What the client told you with their problem and what they want to be different, in their own words. If they said "people phone us because they can't find the price list", write that, not "enhance the information architecture". Your credentials can go in the email that carries the proposal.

## Price by deliverable

Write each line as a thing the client will receive, followed by a | and the price:

- Homepage design | 800
- Contact form | 150

Separate prices let a client with a smaller budget remove a line and still hire you. They also settle later arguments, because anything that is not a line is extra. A line without a price gets a warning and shows as [price] in the draft.

The totals are worked out in whole cents. With lines adding to 3,900.50, tax at 8% and a 40% deposit, the draft shows tax of 312.04, a total of 4,212.54, a deposit of 1,685.02 and a balance of 2,527.52. The deposit is a share of the total with tax included; if your accountant invoices it differently, change the wording. Rupee amounts use lakh commas when the currency is ₹, Rs or INR.

## The sections that save you later

Changes states how many rounds are included in the price. Two is common for design work. Beyond that, the draft says, the work gets its own quote before you start on it.

Not included is worth five minutes. Hosting, stock photos, translation, copywriting and support after launch are the usual surprises.

The draft also says dates hold while the client answers within three working days. Soften it if you like, but keep the idea, since late feedback is what moves most deadlines.

## Proposal, quote or contract?

A quote is a price. A proposal explains the work and then gives the price. Once the client agrees in writing, a proposal can be binding, yet this one says nothing about who owns the work, confidentiality, late payment or what happens if someone cancels. For a small job with a client you know, that may be fine. For anything larger, attach a contract and have it checked.

Send it within a day or two of the call, while they still remember the conversation, and offer to go through it by phone.`,
	features: [
		"Adds line prices, tax, deposit and balance without rounding drift",
		"Accepts prices after a |, a colon or a spaced dash",
		"Flags any deliverable that has no price",
		"Includes limits on changes and a list of what is not covered",
		"Ends with an expiry date for the offer and a line to sign",
		"Prints to PDF without the rest of the web page",
	],
	howToUse: {
		name: "How to write a client proposal",
		steps: [
			{ name: "Fill in the job", text: "Enter Client, Project name and your details, then What the client told you." },
			{ name: "Price the deliverables", text: "One per line under Work and price, and set Currency, Deposit (%) and any tax." },
			{ name: "Set time and limits", text: "Give a start date, Weeks of work, Rounds of changes and the items under Not included." },
			{ name: "Check the totals", text: "Read the figures in the draft and fix any line it reports as missing a price." },
			{ name: "Send it", text: "Use Print or PDF for an attachment, or paste the text into your email." },
		],
	},
	faqs: [
		{ question: "How long should a proposal be?", answer: "One or two pages for a job under a few weeks. The client wants to see that you understood, what they get, when, and the price." },
		{ question: "How much deposit should I ask for?", answer: "Between a quarter and a half is common for freelance work. For a very short job, ask for all of it up front, or for half on delivery." },
		{ question: "Should I show hourly rates?", answer: "Only if you bill by the hour. With fixed prices, an hourly rate invites a discussion about hours when the client cares about results." },
		{ question: "Can I leave tax out?", answer: "Yes. Leave the tax rate empty and the draft shows a single total. If you are registered for VAT or GST, say whether the price includes it." },
		{ question: "What if they ask for a lower price?", answer: "Remove a deliverable and send a new version. Cutting the price of the same work tells them the first figure was padded." },
	],
	seoDescription: "Turn a list of deliverables and prices into a one-page client proposal with tax, deposit, dates and limits on changes. Not a contract by itself.",
};
