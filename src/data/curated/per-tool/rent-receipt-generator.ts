import type { ManualToolContent } from "../../tool-manual-content";

// PAN above 1,00,000 a year and Form 124: incometaxindia.gov.in Form 124 FAQ, KPMG flash alert 2026-081.
// Stamp above 5,000: Indian Stamp Act 1899, Schedule I article 53 and section 2(23).
export const content: ManualToolContent = {
	whatItIs: `This page makes rent receipts for every month of a tenancy in one go, three to an A4 page, ready for the landlord to sign. Fill in the names, the address and the rent once, choose the first and the last month, and print or save a PDF.

## A year in numbers

Asha Rao pays Rakesh Mehta ₹18,500 a month for a flat in Pune and needs April 2026 to March 2027. The page makes 12 receipts, numbered 1 to 12, for ₹2,22,000 in all, on 4 sheets. The first is dated 30 April 2026 and says in words Rupees Eighteen Thousand Five Hundred Only. Every receipt names the month it covers, so there is no doubt later about which one is missing.

If the landlord prefers fewer signatures, How many receipts can join three, six or twelve months into one.

## When you need the landlord's PAN

An employee who claims house rent allowance gives the employer proof of rent. When the rent is more than ₹1,00,000 in a year, about ₹8,333 a month, the Income Tax Department also asks for the landlord's PAN. Since 1 April 2026 this goes in Form 124, which took the place of Form 12BB, and the form asks how you are related to the landlord too.

The page adds up the rent for each financial year, April to March, and reminds you when it passes the limit and the PAN is empty. It also checks that the PAN has the right shape. It cannot tell whether the PAN belongs to your landlord, so copy it from the card.

## The one rupee stamp

Under the Indian Stamp Act a receipt for more than ₹5,000 needs a revenue stamp of ₹1. The law speaks of money, cheques and bills, not only of cash. Tick Leave a box for the revenue stamp and receipts above that amount get a frame for it. Stick the stamp there and let the landlord sign across it. Below that amount no frame appears.

## Do not date receipts ahead

A receipt confirms money that has arrived. If you make the whole year in December, the page says how many receipts carry a later date. Print those now if you like, but have each one signed after the rent for that month has been paid.

Bank transfers leave their own trail, and a statement that shows the same amount on the same days is the best company a receipt can have. Keep the rent agreement with them.

## Outside India

Choose another currency and the PAN check, the stamp and the amount in lakh words go away. What stays is a plain receipt with date, period, property and signature.`,
	features: [
		"Up to 36 months in a run, each receipt dated on the last day of each month",
		"Three on an A4 page, with room for the signature",
		"Amount in figures and in words, grouped as 2,22,000",
		"Reminder when the yearly rent calls for the landlord's PAN",
		"Stamp frame on receipts above ₹5,000",
		"Blank lines are printed for details you leave out",
		"Seven currencies",
	],
	howToUse: {
		name: "How to make rent receipts for a year",
		steps: [
			{ name: "Who and where", text: "Enter Your name (tenant), Landlord's name, Address of the rented property and, for a larger rent, Landlord's PAN." },
			{ name: "Rent and months", text: "Type Rent for one month and set First month and Last month." },
			{ name: "Payment", text: "Choose Paid by. Add a payment reference only if a single one covers all the receipts." },
			{ name: "Look through them", text: "Step through the receipts with the arrows and read the notes above them." },
			{ name: "Print or save as PDF", text: "Choose Save as PDF as the printer if you want a file, then get the signatures." },
		],
	},
	faqs: [
		{ question: "Does my employer accept computer-made rent receipts?", answer: "What counts is the landlord's signature and details that match the rent agreement and your payments. Some employers have their own form, so ask before you print twelve." },
		{ question: "Do I need a revenue stamp if I pay by UPI?", answer: "The Stamp Act article covers receipts above ₹5,000 without limiting them to cash. If your payroll office asks for it only on cash receipts, untick the box and follow that." },
		{ question: "Can I leave out the landlord's PAN?", answer: "Yes, when the rent for the year is ₹1,00,000 or less. Above that the tax form asks for it." },
		{ question: "One receipt a month or one for the year?", answer: "Monthly receipts are the safe choice. Use the quarterly or yearly option only when your employer has said that it is enough." },
		{ question: "Can I pay rent to my parents and use this?", answer: "The receipt itself works for any landlord. The payments have to be real, and Form 124 asks you to state the relationship." },
		{ question: "Are the names and the PAN sent anywhere?", answer: "No. The receipts are put together in your browser, and nothing is kept after you close the page." },
	],
	seoDescription: "Make monthly rent receipts for a whole year, three to an A4 page, with the amount in words, a landlord PAN reminder and a stamp box above ₹5,000. Print or PDF.",
};
