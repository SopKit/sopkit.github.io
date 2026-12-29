import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `List what you spent for work, sort it by category, and hand in a one-page expense report with a total and signature lines. If you had an advance, the report subtracts it and says who owes whom.

## A trip as an example

A client visit cost $28.50 for a taxi, $236.00 for two hotel nights and $76.50 for a dinner. That makes $341.00. With a $200.00 advance the report ends with "Due to employee $141.00". Had the advance been $400.00, it would say "To be returned by employee $59.00". A small table below adds up each category, which saves your finance team from doing it.

## What gets a claim approved faster

- One line per receipt, with the date on that receipt
- For meals, who was there and why, as many tax offices want that
- The hotel split into nights if the city changed
- A purpose that a stranger understands: "Site survey, Lyon plant" and not "Travel"

Number your receipts in the same order as the lines and staple or scan them behind the report. The page itself does not take receipt images.

## Mileage and foreign money

For a private car, multiply the distance by your company's rate and enter the result with the category Mileage. Write the sum in the description: "Pune to Nashik, 212 km at 12 per km".

One report uses one currency. If you paid in another one, convert it at the rate on your card statement and note the original amount beside it. When a trip had many foreign payments, a separate report for each currency is easier to check.

## If you are the one who approves

Compare the period on the report with the dates of the lines, and look for the same amount twice. A receipt and the card slip for the same dinner are the most common double claim, and rarely on purpose.`,
	features: [
		"Categories for travel, accommodation, meals, mileage, supplies and more",
		"Subtotal for each category",
		"Advance deducted, with the balance in either direction",
		"Business purpose and period on the header",
		"Signature lines for employee and approver",
		"Card statement rows can be pasted in",
	],
	howToUse: {
		name: "How to fill in an expense report",
		steps: [
			{ name: "Say what it was for", text: "Enter Business purpose, Period from and Period to." },
			{ name: "Put in your name", text: "Employee is you. Submitted to is the person or department that pays." },
			{ name: "Enter each expense", text: "Date, Category, Description and Amount, one line per receipt." },
			{ name: "Subtract the advance", text: "Type it under Advance already received, or leave that empty." },
			{ name: "Sign and send", text: "Download the PDF, sign it and attach the receipts." },
		],
	},
	faqs: [
		{ question: "Is an expense report the same as an expense claim?", answer: "Yes. Claim is the usual word in Britain and India, and the heading can be switched to it." },
		{ question: "How do I enter tax on expenses?", answer: "Use the amount you paid including tax. If your employer reclaims VAT or GST, add the tax part in the description, because there is no separate column." },
		{ question: "What if I lost a receipt?", answer: "Say so on that line and attach other proof, such as the card statement. Many companies accept this up to a small limit." },
		{ question: "How soon should I send it?", answer: "Your company sets the deadline. Within a week of the trip is wise, while you still remember what each receipt was for." },
		{ question: "Can I use it for my own business?", answer: "Yes, as a simple monthly list for your accountant. It is not a full set of books." },
	],
	seoDescription: "Fill in an expense report with dates, categories, purpose and advance. It totals each category, shows what is due to you and saves a PDF to sign.",
};
