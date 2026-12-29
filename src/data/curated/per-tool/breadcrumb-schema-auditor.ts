import type { ManualToolContent } from "../../tool-manual-content";

// Written from breadcrumbAudit() in lib/engines/seo.js.
// Source: developers.google.com/search/docs/appearance/structured-data/breadcrumb
export const content: ManualToolContent = {
	whatItIs: `Paste your BreadcrumbList JSON-LD, or the whole HTML of a page that contains it, and see each item with the errors that would stop Google from using it. The checks follow the required properties in Google's breadcrumb documentation.

## What Google asks for

- At least two ListItem entries in the list.
- A position on every item, written as a whole number that counts up from 1.
- A name on every item, or on the thing inside its item property.
- An item URL on every entry except the last. If the last one has none, Google uses the address of the page itself.

Those four rules cover nearly every failed breadcrumb. The auditor also checks that the context is schema.org, that no address appears twice, and that addresses are complete.

## Reading the sample

The sample list goes Recipes, Bread, Sourdough for beginners. Press Check breadcrumbs and one line appears under To fix:

- Item 2 has the URL "/recipes/bread/". Write the full address, starting with https://.

Change it to https://example.com/recipes/bread/ and the list passes. The third item has no URL, and that is correct, since it is the page you are on.

## Mistakes that look right

Positions that start at 0 are the classic one. Programmers count from zero and the schema does not. Items that a plugin sorts or removes can also leave a gap, such as 1, 2, 4.

Two generators on one site, for instance a theme and an SEO plugin, often print two lists that disagree. Paste the full page source and every BreadcrumbList is shown in turn. Two lists are allowed when a page can be reached by two routes, but each has to be complete.

A list with one item, usually just Home, does nothing. Google needs two.

A trail that copies the folders in the address is not required either. Google recommends the path a visitor would typically take to the page, and the home page does not have to be in it.

## What valid markup gets you

A trail such as "example.com > Recipes > Bread" can appear in place of the raw address above your title. Google shows this on desktop results only, and valid markup does not guarantee it. It has no effect on the breadcrumb links people see on your page. Those are separate HTML, and Google expects the two to describe the same trail.

This page checks the markup, not your live URL. After you publish, run the address through Google's Rich Results Test, which also sees data that JavaScript adds. Microdata and RDFa breadcrumbs are not read here; only JSON-LD is.`,
	features: [
		"Accepts raw JSON-LD or a full page of HTML",
		"Finds lists inside @graph, arrays and WebPage breadcrumb properties",
		"Shows each trail with its names and addresses in order",
		"Names the item and the property for every error",
		"Accepts a last item without a URL, as Google does",
		"Explains JSON that cannot be parsed instead of failing silently",
	],
	howToUse: {
		name: "How to check breadcrumb structured data",
		steps: [
			{ name: "Copy the markup", text: "Take the JSON-LD block from your template, or the full source of the page." },
			{ name: "Paste it", text: "Put it in the Input box in place of the sample." },
			{ name: "Check", text: "Press Check breadcrumbs. Each list is printed with its items numbered." },
			{ name: "Fix what is listed", text: "Correct the lines under To fix and check again until none remain." },
		],
	},
	faqs: [
		{ question: "Does the last breadcrumb need a URL?", answer: "No. Google treats the final item as the current page when item is left out. Every earlier item needs one." },
		{ question: "Should breadcrumb positions start at 0 or 1?", answer: "At 1. The first item is position 1 and each following item adds one." },
		{ question: "Why are my breadcrumbs not showing in Google?", answer: "They appear on desktop only and are never guaranteed, even with valid markup. If the check passes, confirm in Search Console that the page is indexed and wait for a new crawl." },
		{ question: "Can I use relative URLs in breadcrumb schema?", answer: "Use full addresses. A relative path leaves it to each reader to work out the domain, and the auditor reports it." },
		{ question: "Do I need breadcrumb schema if my page already shows breadcrumbs?", answer: "It is optional. The visible links help visitors; the markup tells search engines the same trail in a form they do not have to guess." },
	],
	seoDescription: "Paste JSON-LD or page HTML to validate a BreadcrumbList: positions, names, item URLs and the two-item minimum. Follows Google's documented requirements.",
};
