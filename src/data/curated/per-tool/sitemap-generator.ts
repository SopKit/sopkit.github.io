import type { ManualToolContent } from "../../tool-manual-content";

// Written from buildSitemaps() in lib/seo-tools/sitemap.ts; the worked example was run through it.
// Sources: sitemaps.org/protocol.html, developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
// and .../large-sitemaps
export const content: ManualToolContent = {
	whatItIs: `Turn a list of page addresses into a valid sitemap.xml, with a last-modified date for each page if you have one. You supply the addresses: this page does not visit your site to find them.

That makes it a good fit for a small site, a set of landing pages or an export from your shop or database. If your site runs on WordPress, Shopify, Wix or a similar system, it already publishes a sitemap that updates itself, and a hand-made copy would only go stale.

## One line in, one entry out

Write an address, a space and a date:

- https://example.com/ 2026-03-15
- https://example.com/search?type=tea&page=2

The second line becomes https://example.com/search?type=tea&amp;page=2 inside the file. XML does not allow a bare ampersand, and this is the error that breaks most hand-written sitemaps. Letters outside English are percent-encoded in the same step, so ü turns into %C3%BC.

Spreadsheets work too. Copy two columns, address and date, and paste them; a tab, comma or semicolon between them is fine.

## Dates that help and tags that do not

Google uses the last-modified date when it is consistently right. Give the day on which the main content changed, not the day on which you made the file. One date on every page tells it nothing, and a site that does this may see its dates ignored.

Change frequency and priority are part of the format, but Google ignores both. The fields are here for other systems that still ask for them, and they start empty.

## Limits, handled for you

- A sitemap holds at most 50,000 addresses and 50 MB uncompressed. A longer list is cut into sitemap-1.xml, sitemap-2.xml and so on, with a sitemap-index.xml that names them.
- Every address must share one protocol and domain. A line that differs is reported with its number, because https://www.example.com and https://example.com count as two sites.
- Addresses that appear twice are written once, and anything after a # is dropped.

## Which pages to list

Include the version of each page that you want in search results. Leave out redirects, error pages, pages with a noindex tag and pages whose canonical points elsewhere. A sitemap is a hint. It helps search engines find pages, and it does not oblige them to index any.`,
	features: [
		"A separate last-modified date for each address",
		"Escapes & and other reserved characters and encodes non-English letters",
		"Splits lists over 50,000 addresses or 50 MB and writes the index file",
		"Reports the number of the line that is wrong",
		"Removes repeats and # parts and tells you how many",
		"Pastes straight from two spreadsheet columns",
	],
	howToUse: {
		name: "How to make an XML sitemap from a list of URLs",
		steps: [
			{ name: "Paste the addresses", text: "Put one full address on each line under Page addresses, with a date such as 2026-03-15 after it if you know one." },
			{ name: "Set the options", text: "Give a date for the lines without one, or leave it empty. Skip change frequency and priority if the sitemap is for Google." },
			{ name: "Create the file", text: "Press Create sitemap and download sitemap.xml, or all the parts if the list was split." },
			{ name: "Publish it", text: "Upload it to the root of your site, add a Sitemap line to robots.txt and submit the address in Google Search Console." },
		],
	},
	faqs: [
		{ question: "Can it crawl my website and find the pages?", answer: "No. A page in your browser is not allowed to read other sites freely. Export the list from your CMS, or use a desktop crawler, and paste the result here." },
		{ question: "Where does sitemap.xml go?", answer: "At the root of the host, as in https://example.com/sitemap.xml. From a subfolder it only counts for addresses inside that folder, unless you submit it through Search Console." },
		{ question: "Do I need a sitemap for a small site?", answer: "Google says that a site of about 500 pages or fewer, with every page linked from the others, may not need one. It does no harm to have it." },
		{ question: "How often should I update it?", answer: "Whenever pages are added, removed or changed in substance. If that is more than now and then, let your CMS or build script produce it." },
		{ question: "Should images or videos be listed?", answer: "This tool writes page addresses only. Google supports extra tags for images, video and news, which are usually produced by a plugin." },
	],
	seoDescription: "Paste page URLs, with a date for each if you like, and get a valid sitemap.xml. Escapes &, checks dates and splits lists over 50,000 URLs with an index file.",
};
