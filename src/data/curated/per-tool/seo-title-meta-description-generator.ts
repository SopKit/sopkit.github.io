import type { ManualToolContent } from "../../tool-manual-content";

// Written from SeoTitleGenerator.tsx and lib/seo-tools/title-drafts.ts.
// Sources: developers.google.com/search/docs/appearance/title-link and /snippet
export const content: ManualToolContent = {
	whatItIs: `Say what kind of page you have, name its subject and add one true detail. You get several title drafts and two meta descriptions, each measured against the width of a Google result, and you copy the pair you like.

The drafts are built from sentence patterns, not by an AI model. Nothing is added that you did not type: no "best", no "free", no year. If a draft says "same-day visits", it is because you said so.

## Seven kinds of page

A recipe and a plumber need different titles, so the first choice changes the pattern:

- How-to guide: How to, then the task
- List or round-up: the number of items first
- Product page: name, then the detail that sells it
- Local service: service and town together
- Comparison: one option vs the other
- Online tool: name and what it handles
- Article or explainer: subject, then the angle

## From five words to a pair

Choose Comparison and the boxes fill with an example: gas geyser, electric geyser, "running cost for a family of four". Three titles come back.

- Gas Geyser vs Electric Geyser, 273 pixels
- Gas Geyser vs Electric Geyser: Running cost for a family of four, 567 pixels
- Gas Geyser or Electric Geyser: How to Choose, 419 pixels

The second is the most useful to a searcher but runs 6 pixels past the 561 that usually fit, before any site name is added. Change "for a family of four" to "for 4 people" and there is space again. The descriptions draw on What the page holds: a cost table, safety points and which suits a small flat.

## The detail does the work

Compare "AC Repair in Ranchi" with "AC Repair in Ranchi: Same-day visits". The first could belong to fifty companies. A number, a time limit, a size or a condition is what makes someone choose one result over its neighbours, and it is the one thing a generator cannot supply. If you cannot think of one, look at the page for a fact a customer would repeat to a friend.

Promise only what the page delivers. A visitor who does not find the 10-minute method goes straight back to the results.

## Before you paste

- Give every page its own title. Google names repeated or boilerplate titles as a reason to replace them with its own.
- Make the main heading and the title agree. They need not be identical.
- Read the draft aloud. Patterns cannot tell when your phrase does not fit, for example a plural after "vs".
- Leave out the site name if it pushes the title over the limit. Google often shows the site name on its own line.

The words are English patterns. You can type any language into the boxes, but "How to" and "Includes" stay in English.`,
	features: [
		"Patterns for seven kinds of page, from guides to local services",
		"Uses only your words, with no filler claims",
		"Width of every draft in pixels, with a warning when it is too long",
		"Side-by-side drafts you can switch between in a result preview",
		"Copies the title, the description or both as HTML",
		"Keeps names with their own capitals, such as iPhone and PDF",
	],
	howToUse: {
		name: "How to write a title and meta description",
		steps: [
			{ name: "Choose the page type", text: "Pick it under Kind of page. The example changes to match." },
			{ name: "Describe the page", text: "Type the subject, One true detail and What the page holds. Local services also have a Town or area box." },
			{ name: "Pick a pair", text: "Select a title and a description from the drafts. The preview shows them together." },
			{ name: "Copy and adjust", text: "Use Copy title, Copy description or Copy as HTML, then polish the wording by hand." },
		],
	},
	faqs: [
		{ question: "Is this an AI title generator?", answer: "No. It fills set patterns with your words in the browser, so the same input always gives the same drafts and nothing is sent to a model." },
		{ question: "Should the brand name be in the title?", answer: "At the end, if it fits. Put it first only on the home page or when people search for the brand itself." },
		{ question: "How many keywords should a title contain?", answer: "One clear phrase that says what the page is. Repeating variations of it reads badly and Google warns against stuffing titles." },
		{ question: "Will Google use my meta description?", answer: "Sometimes. It mostly takes snippets from the page text and uses the description when that sums up the page better for the search." },
		{ question: "Can two pages share a description?", answer: "Avoid it. If you cannot write one for every page, write them for the important pages and leave the rest without." },
	],
	seoDescription: "Draft SEO titles and meta descriptions for a guide, product, service or comparison from your own words. Each draft is measured in pixels. No AI, no filler.",
};
