import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A scanner that reads one side at a time gives you all the front pages, then all the back pages. This tool shuffles them together into reading order: front 1, back 1, front 2, back 2. It works with two separate PDFs or with one PDF that holds the fronts first and the backs after them.

## Scanning a two-sided stack

Put the stack in the feeder and scan the fronts. Then take the whole pile, turn it over in one piece without sorting it, and scan again. The last sheet now goes through first, so the backs arrive in reverse: back 3, back 2, back 1.

That is why "Back pages are in reverse order" is switched on when the page opens. Switch it off only if you turned the sheets over one by one, or if your scanner software already put the backs in order.

## An example with three sheets

The fronts file held F1, F2, F3 and the backs file B3, B2, B1. With the settings as they are, the result read F1, B1, F2, B2, F3, B3. One combined file with F1, F2, F3, B3, B2, B1 gave the same result after we set "Where are the back pages?" to "In the same PDF, after the fronts".

Under the file name is a list that names the source of every page, such as "Page 2: back of sheet 1 (page 3 of the backs file)". If something is off, this list shows where.

## When the counts do not match

A combined file is cut in the middle. With five pages, the first three are taken as fronts and the last two as backs, which is right when the final sheet had an empty back that you did not scan. The result then starts with "Check the order", because an odd or unequal count has another common cause: the feeder pulled two sheets at once.

A missed sheet shifts every page after it. The quickest check is the last page. If the back of the last sheet does not belong to its front, count the paper, find the missing sheet and scan again.

Blank backs count too. Do not delete them before merging, because the pairs then no longer line up. Merge first and remove the blank pages afterwards.

## What the new file contains

The pages are copied without scanning or compressing them again, so the quality is the same. Bookmarks are not kept, though fresh scans rarely have any. The scan is still a set of pictures; add a text layer afterwards if you want to search it.

If the backs come out upside down, the stack was turned over the short edge instead of the long one. The order is still right. Turn the back pages by 180° in the Page Organizer, two presses of the rotate button for each.`,
	features: [
		"Joins a fronts PDF and a backs PDF into reading order",
		"Also sorts a single PDF that holds all fronts, then all backs",
		"Reverses the backs for a stack that was flipped over in one piece",
		"Lists where every page of the result came from",
		"Warns when the number of fronts and backs differs",
		"Copies pages as they are, with no loss of scan quality",
	],
	howToUse: {
		name: "How to merge front and back scans",
		steps: [
			{ name: "Add the fronts", text: "Drop the PDF with the front pages on the first box. If everything is in one file, drop that file here." },
			{ name: "Add the backs", text: "Drop the second PDF on the box for back scans, or set \"Where are the back pages?\" to \"In the same PDF, after the fronts\"." },
			{ name: "Check the order switch", text: "Leave \"Back pages are in reverse order\" on if you flipped the whole stack over." },
			{ name: "Press Merge front and back pages", text: "Compare the list with your paper, then download the file and look at the last two pages." },
		],
	},
	faqs: [
		{ question: "How do I scan double-sided pages without a duplex scanner?", answer: "Scan all the fronts, turn the whole stack over, and scan it again. Then join the two scans here with the reverse switch on." },
		{ question: "Why are the backs next to the wrong fronts?", answer: "Either the reverse switch is in the wrong position or the feeder skipped a sheet. If page 2 is the back of the last sheet, flip the switch." },
		{ question: "What if the last sheet has no back?", answer: "That is fine. The extra front goes at the end by itself, and the page shows a note so you can confirm it was intended." },
		{ question: "Can I join more than two files?", answer: "Join the fronts with each other first using PDF Merger, do the same with the backs, and bring the two results here." },
		{ question: "Can I use it for something other than scans?", answer: "Yes. It alternates the pages of any two PDFs, for example an original and its translation, if you switch the reverse option off." },
	],
	seoDescription: "Join separate scans of front and back pages into reading order, from two PDFs or one. Reverses a flipped stack and warns if the page counts differ.",
};
