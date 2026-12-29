import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Print a date on the pages of a PDF: the day a letter came in, the day a price list became valid, or the day you sent a draft. You choose the wording, the place and the pages.

## The date and how it is written

The box starts with today's date from the clock of your computer. You can type any other day in the form year-month-day. How it appears on the page is set in the list below it: as 2026-12-30, or with the month as a word. Writing the month out avoids a common mix-up, since 03/04 is 3 April in India and Britain, but March 4 in the United States.

Text before the date turns it into a stamp. "Received" gives "Received 30 December 2026", and "Valid from" or "Draft" work the same way.

## Where it lands

There are seven places: left, middle or right at the top or bottom, and the centre of the page. The small margin keeps the line inside the area that most printers can reach. If the bottom already has a page number, take a corner at the top.

We tried it on a file with six different sheets, three of them stored sideways or upside down, and one cropped. The date stood upright at the bottom of every page as you see it on the screen. Tools that ignore the stored turn print it along the side of such pages.

## Only the first page?

Type 1 in the Pages box. For letters that is usually what you want. Contracts and drawings often need the date on every sheet, so the box is empty at the start, which means all pages.

## What a date like this proves

Nothing, in the strict sense. It is printed text, and anyone can type any date. If you need proof of the time, you want a digital signature with a time stamp from a certificate service, or a mail with a receipt. For filing and for telling versions apart, the printed date does the job.

The line is real text, so you can find it with a search later. It is written in one of the standard PDF fonts, which hold Western European letters. A prefix in Hindi or another script is refused with a message.`,
	features: [
		"Starts with today's date and accepts any other day",
		"Several ways to write the date, with the month as a number or a word",
		"Words such as Received or Valid from in front of it",
		"Seven places on the page, with size and color to choose",
		"Stands upright on pages that are stored sideways",
		"One page, some pages or all of them",
	],
	howToUse: {
		name: "How to add a date to a PDF",
		steps: [
			{ name: "Choose the PDF", text: "Drop the file that needs a date." },
			{ name: "Set the date", text: "Check the day, choose how to write it, and add a word in front if you like." },
			{ name: "Choose the place", text: "Pick a position and font size. Type 1 in Pages for the first page only." },
			{ name: "Add it", text: "Press Add date and download the copy ending in -dated.pdf." },
		],
	},
	faqs: [
		{ question: "Does the date change by itself when I open the file later?", answer: "No. It is printed on the page once and stays as it is." },
		{ question: "Can I remove the date again?", answer: "Not with this tool. Keep the file without the date." },
		{ question: "Can I add the time too?", answer: "Only as part of the text in front, for example \"Received 14:30 on\"." },
		{ question: "Why was my date refused?", answer: "It has to be a real day written as year-month-day, such as 2026-12-30. 31 June does not exist." },
		{ question: "Can I put different dates on different pages?", answer: "Run the tool twice: first for one group of pages, then open the result and stamp the others." },
	],
	seoDescription: "Stamp today's or any other date on the pages of a PDF, with words such as Received in front. Choose place, size and pages. Works on sideways scans.",
};
