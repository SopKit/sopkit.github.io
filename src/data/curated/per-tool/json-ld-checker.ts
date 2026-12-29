import type { ManualToolContent } from "../../tool-manual-content";

// Written from auditStructuredData() in lib/seo-tools/structured-data-rules.ts and the sample on the page.
// Sources: developers.google.com/search/docs/appearance/structured-data/ (one page per type, read December 2026),
// developers.google.com/search/updates
export const content: ManualToolContent = {
	whatItIs: `Paste JSON-LD, or the full HTML of a page, and see which required properties are missing and which values Google cannot read. Each item on the page gets its own section, with problems to fix first and suggestions after them.

## A small product with three mistakes

The sample describes a mug. It is valid JSON, and a plain JSON checker would be satisfied. This one reports:

- offers.price: "₹499" is not a plain number. Write 499.00 and leave the currency to priceCurrency.
- image: "/photos/mug.jpg" is not a full address.
- Description and brand are not required, but useful.

Fix the first two and the verdict changes to "Has what Google requires for its product snippet feature".

## Three layers of checking

First comes the syntax. If the text is not JSON, the browser's own message says where it stops. A trailing comma and curly quotes from a word processor are the usual reasons.

Next come the properties. The rules cover Article, Product, Offer, Review, AggregateRating, LocalBusiness, Organization, Event, Recipe, VideoObject, SoftwareApplication, BreadcrumbList, JobPosting and WebSite, together with common subtypes such as BlogPosting, Restaurant and MusicEvent. A type outside that set is still shown, with a note that no Google rules were applied.

Last come the values. Dates and durations must follow ISO 8601, currencies need three letters, stock status must be a schema.org word, and links must be complete. Type names are case-sensitive, so "product" is reported and "Product" passes.

## Markup that has lost its purpose

Old templates often carry types that Google has retired. The checker names them: FAQPage since 7 May 2026, HowTo, SpecialAnnouncement and the SearchAction that used to give a search box under a site's name. The markup is harmless, and you can leave it for other readers or take it out.

## How far to trust a clean result

No errors here means that nothing required is absent and the values have the right form. It does not mean that the facts are true, that they are visible on the page, or that Google will show a rich result.

Markup that a script adds after loading is not in the source you copy from "View source". Copy the rendered HTML from the browser's inspector instead, or use Google's Rich Results Test, which runs the page.`,
	features: [
		"Reads raw JSON-LD or every script block in a page of HTML",
		"Required and recommended properties from Google's documentation, by type",
		"Checks prices, currencies, dates, durations, stock status and links",
		"Follows @graph lists and @id references",
		"Names result types that Google has retired",
		"Says so when it has no rules for a type",
	],
	howToUse: {
		name: "How to check JSON-LD structured data",
		steps: [
			{ name: "Copy the markup", text: "Take the JSON from your template, or copy the source of the published page." },
			{ name: "Paste it", text: "Replace the sample in the box. HTML and bare JSON are told apart automatically." },
			{ name: "Check", text: "Press Check structured data." },
			{ name: "Work from the top", text: "Correct everything under To fix, then decide which of the suggestions apply to you." },
		],
	},
	faqs: [
		{ question: "How is this different from Google's Rich Results Test?", answer: "Google's test loads a live address and shows which rich results it supports. This page works on text you paste, so you can check code before it is published and without sending it anywhere." },
		{ question: "Is a missing recommended property an error?", answer: "No. Google can use the item without it. Add it when you have the information, and leave it out when you do not." },
		{ question: "Why does my rating need itemReviewed?", answer: "Because it stands alone. A rating inside a Product already belongs to that product. A rating at the top level has to say what it rates." },
		{ question: "Does it check microdata?", answer: "No, only JSON-LD. Microdata and RDFa are spread over the HTML and need another kind of reader." },
		{ question: "My schema is valid but no rich result appears. Why?", answer: "Valid markup only makes a page eligible. Google decides for each search, and it can take days until a page is crawled again. Search Console lists the items it has found." },
		{ question: "Can I check several blocks at once?", answer: "Yes. Paste the page's HTML and all its JSON-LD blocks are checked together, so references from one block to another are followed." },
	],
	seoDescription: "Paste JSON-LD or page HTML to check it against Google's required properties. Finds missing fields, bad prices, dates and links, and retired result types.",
};
