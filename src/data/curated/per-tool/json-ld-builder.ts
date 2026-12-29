import type { ManualToolContent } from "../../tool-manual-content";

// Written from JSON_LD_FORMS in lib/seo-tools/json-ld-forms.ts and the rules in structured-data-rules.ts.
// Sources: developers.google.com/search/docs/appearance/structured-data/ (article, product-snippet, local-business,
// event, recipe, video, job-posting, organization, software-app, breadcrumb), .../site-names, search/updates (May 2026)
export const content: ManualToolContent = {
	whatItIs: `Fill in a form about your article, product, shop or event and copy the finished JSON-LD script tag into the page. While you type, the result is compared with the properties Google asks for, and anything required that is missing is named.

## Eleven kinds of page

Article, product, local business, organization, breadcrumb, event, recipe, video, software, job posting and website name each have their own form. Fields you leave empty are left out of the code. A box for extra properties takes anything the form does not cover.

Values are put into the shape that schema.org wants. Opening hours are the clearest case. Type "Mon-Sat 07:30-20:00" and the output holds an OpeningHoursSpecification with six day names, opens 07:30 and closes 20:00. Ten minutes of preparation becomes PT10M, and a stock choice becomes https://schema.org/InStock.

## What is required, type by type

- Article has no required property at all. Headline, image, dates and author are recommended.
- Product needs a name and at least one of offers, a review or an average rating.
- Local business needs a name and an address.
- Event needs a name, a start date and a place with an address.
- Recipe needs a name and an image.
- Video needs a title, a thumbnail and an upload date.
- Software needs a name, a price and a rating or review. The form will report the rating as missing until you have real ones. Do not invent them: Google's rules say that ratings must come directly from users.

## What it cannot do for you

Correct markup makes a page eligible for a rich result. It does not promise one, and it is no direct route to a higher position. The same facts must also be visible on the page.

Some types that older guides praise no longer do anything in Google. FAQ results ended on 7 May 2026, how-to results are gone as well, and so is the sitelinks search box. That is why there are no forms for them here.

## Where the code goes

Paste the whole script tag into the head or body of the page it describes. One page can hold several tags. The less-than sign is written as \\u003c inside the data, so text that happens to contain a closing script tag cannot break your page.`,
	features: [
		"Forms for eleven schema.org types, each with a filled example",
		"Live check against the required and recommended properties in Google's documentation",
		"Plain opening hours, minutes and prices turned into schema.org values",
		"Complete script tag, safe to paste into HTML",
		"Box for extra properties in raw JSON",
		"Keeps what you typed when you switch between types",
	],
	howToUse: {
		name: "How to create JSON-LD structured data",
		steps: [
			{ name: "Choose the type", text: "Pick the entry that matches the main subject under What the page is about." },
			{ name: "Fill in the form", text: "Replace the example with your own details, or press Empty the form first. Use full addresses that start with https://." },
			{ name: "Clear the list", text: "Read Checked against Google's list and add what it asks for." },
			{ name: "Copy and test", text: "Press Copy, paste the tag into your page, publish it and run the address through Google's Rich Results Test." },
		],
	},
	faqs: [
		{ question: "Is JSON-LD better than microdata?", answer: "Google supports both and recommends JSON-LD where a site can use it, since it is easier to maintain. The data sits in one block and does not have to be woven into the HTML." },
		{ question: "Can I put two types on one page?", answer: "Yes. A recipe page often has a Recipe, a BreadcrumbList and a VideoObject. Make each one here and paste them one after another." },
		{ question: "Does structured data improve rankings?", answer: "Not directly. It can make a listing more noticeable when a rich result is shown, and it helps a search engine understand what the page is about." },
		{ question: "Which date format should I use?", answer: "ISO 8601. A day is 2026-03-15. A time needs a zone, as in 2026-03-15T19:30:00+05:30, or it may be read in the wrong one." },
		{ question: "Why is there no FAQ form?", answer: "Google stopped showing FAQ rich results in May 2026. FAQPage markup is still valid schema.org, and a separate FAQ schema tool on this site writes it for systems that want it." },
	],
	seoDescription: "Fill in a form and copy ready JSON-LD for articles, products, local businesses, events, recipes, videos and jobs, checked against Google's required fields.",
};
