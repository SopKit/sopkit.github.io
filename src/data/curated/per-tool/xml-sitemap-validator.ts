import type { ManualToolContent } from "../../tool-manual-content";

// Written from checkSitemap() in lib/seo-tools/sitemap.ts and the sample on the page.
// Sources: sitemaps.org/protocol.html, developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap,
// developers.google.com/search/docs/crawling-indexing/sitemaps/large-sitemaps
export const content: ManualToolContent = {
	whatItIs: `Open or paste an XML sitemap and get every problem in it at once, each with the number of its entry. Sitemap index files and compressed .xml.gz files work as well.

## Reading the report

The first line is the verdict, VALID or NOT VALID. Below it are the number of entries, the size and how many entries carry a date. Then come two lists. To fix holds what breaks the sitemap protocol. Worth checking holds things that are allowed but look like a mistake.

The sample on the page shows both kinds of trouble that people meet most. Its second entry has the address /guides/ and the date 15-03-2026. The report says:

- Entry 2: "/guides/" is not a full address. Start it with https:// and the domain.
- Entry 2: lastmod "15-03-2026" is not a W3C date. Write 2026-03-15, or a time with a zone.

## What counts as an error

- The file is not well-formed XML, often because of a bare & in an address. Write it as &amp;.
- The first tag lacks the namespace http://www.sitemaps.org/schemas/sitemap/0.9. It is a fixed name, not a link, so "correcting" it to https breaks the file.
- There are more than 50,000 entries or more than 50 MB of uncompressed text.
- An address is relative, belongs to another domain or protocol than the first one, or has 2,048 characters or more.
- A loc is missing, or a date, change frequency or priority has a value the protocol does not know.

## What is only worth a look

Repeated addresses, dates in the future and the same date on every entry do not invalidate a sitemap. They do suggest that the script behind it is wrong. Google uses lastmod only when the dates prove to be accurate, so a sitemap that stamps today on every page throws that signal away.

Tags in an unusual order land in this list too. The schema wants loc, lastmod, changefreq and priority in sequence, and strict validators object to any other.

## What a valid file does not prove

The addresses are read, not visited. A sitemap can be perfectly valid and list pages that redirect, return a 404 or carry a noindex tag. Search Console shows those under Page indexing after Google has crawled them. Image, video and hreflang tags are counted but not examined.`,
	features: [
		"Lists all problems in one pass, by entry number",
		"Opens .xml and .xml.gz files or takes pasted text",
		"Handles URL sitemaps and sitemap index files",
		"Checks the 50,000-entry and 50 MB limits",
		"Checks W3C dates, namespaces, address length and mixed domains",
		"Separates real errors from things that are merely suspicious",
	],
	howToUse: {
		name: "How to validate an XML sitemap",
		steps: [
			{ name: "Get the file", text: "Open your sitemap address in the browser and save it, or copy its source." },
			{ name: "Load it", text: "Choose the file under Open sitemap.xml, or paste the XML in the box. A chosen file is used before pasted text." },
			{ name: "Check", text: "Press Check sitemap." },
			{ name: "Repair and repeat", text: "Work through To fix first. For a sitemap index, check each of the files it names as well." },
		],
	},
	faqs: [
		{ question: "Why does Google say that my sitemap could not be fetched?", answer: "That is about reaching the file, not about its content. Check that the address returns a 200 status, is not blocked by robots.txt and does not need a login." },
		{ question: "Can I give the address of my sitemap instead of the file?", answer: "No. Browsers stop a page from reading files on other sites, and this tool has no server that could do it. Download the file first." },
		{ question: "Does the sitemap have to be called sitemap.xml?", answer: "Any name works as long as you submit it in Search Console or name it in robots.txt." },
		{ question: "Is it a problem if a page is missing from the sitemap?", answer: "Not by itself. Search engines also find pages through links. A sitemap matters most for new sites and for pages that few others link to." },
		{ question: "Should I remove priority and changefreq?", answer: "You may. Google ignores both, so they only add to the size of the file." },
	],
	seoDescription: "Validate sitemap.xml, .gz and sitemap index files. See every error with its entry number: bad dates, relative URLs, unescaped &, wrong namespace, size limits.",
};
