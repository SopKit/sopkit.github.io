import type { ManualToolContent } from "../../tool-manual-content";

// Written from HtmlExtractorTool.tsx (mode "meta") and src/lib/text/html-extract.ts. The example was run on the page.
// Source: developers.google.com/search/docs/crawling-indexing/special-tags
export const content: ManualToolContent = {
	whatItIs: `Paste the HTML of a page and get its title, meta tags, link tags and headings as a list, each with a copy button. The whole list can be saved as a CSV file, for example to compare the pages of a site in a spreadsheet.

## What is taken out

- Title and description, with their length in characters
- Canonical address, robots, language, charset and viewport
- Author, keywords, theme colour and generator, which often names the content system
- Icons and the web app manifest
- Language versions (hreflang) and news feeds
- Open Graph, Twitter, article and product tags
- The types in JSON-LD blocks, such as Recipe or FAQPage
- All headings from h1 to h3, in the order of the page

At the end, a line names what is missing of the things most pages need.

## A test page with four mistakes

A small shop page went in with two h1 headings, a robots tag, two JSON-LD blocks and no description. The list had 13 entries. These deserved a second look:

- robots: noindex, follow. This page asks search engines to leave it out. It is a typical leftover from the time before a launch, and nothing on the visible page hints at it.
- structured data: JSON-LD that is not valid JSON. One comma too many in the second block was enough. The first block was read as Organization, Product + Thing.
- Not found: meta description, canonical link, viewport, og:image.
- The page has 2 h1 headings.

An h4 in the same page was not listed. For the complete outline with skipped levels, use the heading hierarchy checker.

## Which HTML to paste

Press Ctrl+U to see the source as the server sent it. Pages built by JavaScript add their tags later, so the source can look almost empty. For those, open the developer tools with F12, right-click the html element at the top, choose Copy, then Copy outerHTML. If the two versions differ, that is itself a finding: some programs, among them most link previews in chat apps, read only the first one.

A saved .html file works as well, also from old sites that were not written in UTF-8.

## What it does not judge

It lists and counts, and gives no marks. A title of 70 characters is not an error, only likely to be cut in a search result. The page also cannot fetch an address for you, because browsers do not let one site read another. If you want to enter a web address and have the tags checked, use the meta tag checker.`,
	features: [
		"Title, description, canonical, robots, language and viewport",
		"Tags for link previews, such as og:image and twitter:card",
		"JSON-LD types, and a warning if a block is not valid JSON",
		"hreflang, feeds, icons and manifest",
		"Headings h1 to h3 and a note about several h1",
		"Lists common tags that are missing",
		"Copies single values or saves all as CSV",
	],
	howToUse: {
		name: "How to extract meta tags from HTML",
		steps: [
			{ name: "Get the source", text: "On the page, press Ctrl+U, or Cmd+Option+U on a Mac, and copy everything." },
			{ name: "Paste it", text: "Put it into HTML source, or press Clear and choose a saved page with Open an HTML file." },
			{ name: "Read the last line first", text: "Not found names the tags that the page does not have." },
			{ name: "Take the values", text: "Use the copy icon of one entry, Copy list for all, or Download .csv." },
		],
	},
	faqs: [
		{ question: "Can I enter a URL instead of HTML?", answer: "Not here. The meta tag checker on this site takes an address." },
		{ question: "Does Google still use meta keywords?", answer: "No, Google ignores them. They are listed because they show which words a competitor or an older version of the site had in mind." },
		{ question: "Why is the description in Google different from the one in the list?", answer: "Google often picks a sentence from the page that fits the search better. The tag is a suggestion." },
		{ question: "Does it check my structured data?", answer: "Only if it is valid JSON and which types it contains. If the fields are complete for a rich result, only a validator such as Google's Rich Results Test can say." },
		{ question: "Why is the list empty although the page has a title?", answer: "Perhaps only a part of the body was copied. The title and the meta tags stand in the head, near the start of the source." },
	],
	seoDescription: "Paste HTML and list its title, meta tags, canonical, robots, Open Graph, JSON-LD types and h1 to h3 headings. Shows what is missing and saves a CSV.",
};
