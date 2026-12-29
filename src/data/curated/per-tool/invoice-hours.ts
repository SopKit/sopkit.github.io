import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Bill a client for time. Enter the work done with the hours for each entry, set one hourly rate, and the page makes an invoice that shows the entries, the total hours and the amount due.

## Type the time the way you noted it

Three notations work, and you can mix them:

- 2.25 means two and a quarter hours
- 1:30 means one hour and thirty minutes
- 09:15-13:00 is a start and an end; 22:00-06:00 runs past midnight and counts as 8 hours

The entries on the page use one of each. 1:30, 09:15-13:00 and 2.25 add up to 7.50 hours, and at $60 an hour the invoice is $450.00.

Mind the colon. 1.30 and 1:30 are different: the first is 1 hour 18 minutes.

## Rounding, and being open about it

Lawyers and consultants often bill in tenths of an hour, trades in quarters. Choose one of the rules under Round each entry and it is applied to every line before the total. A 52-minute call becomes 0.90 h on tenths and 0.75 h on the nearest quarter. If you round up, your contract should say so, as it can add several hours to a month of short calls.

Without rounding, amounts are taken from the exact minutes. The hours column shows two decimals, so 20 minutes prints as 0.33 while the money is for a full third of an hour.

## Descriptions that get paid

A client pays a line they understand. "Homepage layout, second version after your comments" answers a question that "Design, 3.75 h" raises. Give each day or task its own line and keep unpaid work out, or list it and mention that it was free of charge.

## Different rates

All lines share the rate. If you charge less for travel than for work, make two invoices or convert the travel time: one hour at half rate is 0.5.`,
	features: [
		"Accepts decimal hours, h:mm and start-end times",
		"Rounds to 6 or 15 minutes if your contract says so",
		"Date on every entry",
		"Discount and one tax",
		"Rows from a timesheet can be pasted",
		"Project name and payment due date in the header",
	],
	howToUse: {
		name: "How to invoice hourly work",
		steps: [
			{ name: "Fill in the header", text: "Invoice number, Payment due date and Project or job." },
			{ name: "Set the Hourly rate", text: "Then pick a rule under Round each entry, or leave No rounding." },
			{ name: "Log each task", text: "Date, Description and Time worked. Paste rows is quicker for a whole month." },
			{ name: "Add tax and payment details", text: "Give your bank account or payment link in the box at the end." },
			{ name: "Check the total hours and save", text: "Compare them with your timesheet before you press Download PDF." },
		],
	},
	faqs: [
		{ question: "How do I subtract a lunch break?", answer: "Use two entries, for example 09:00-12:30 and 13:00-17:30, or type the net time as 8:00." },
		{ question: "What is 45 minutes in decimal hours?", answer: "0.75. Divide the minutes by 60, or type 0:45 and let the page do it." },
		{ question: "Can I add a fixed price or expenses?", answer: "This invoice has only time lines. Put fixed fees and costs on a normal invoice." },
		{ question: "Does it track time as I work?", answer: "No, it turns times you already have into an invoice." },
		{ question: "Is it a valid tax invoice?", answer: "It can be headed Tax Invoice and has space for your tax ID, but your country may ask for more. Indian GST needs HSN or SAC codes and the split into CGST and SGST, which this layout lacks." },
	],
	seoDescription: "Turn a timesheet into an invoice. Type hours as 7.5, 7:30 or 09:00-17:30, round them if agreed, set your hourly rate and tax, and save the PDF.",
};
