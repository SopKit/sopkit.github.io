import type { ManualToolContent } from "../../tool-manual-content";

// Written from MetaTagChecker.tsx and lib/seo-tools/page-check.ts, tested in tests/unit/meta-tag-checker.test.ts.
// Server limits read from the inspector's own code (GET /v1/net/meta).
// Sources: developers.google.com/search/docs/crawling-indexing/special-tags, /robots-meta-tag, /fundamentals/seo-starter-guide
export const content: ManualToolContent = {
	whatItIs: `Enter the address of a public page to see its title, meta description, canonical, robots tag and the tags that build a shared link, with anything wrong listed first. You can also paste HTML, which works for drafts, local sites and pages behind a login.

It checks one page's code. It does not look up where that page ranks in Google, and no score is given, because a single number would hide which of the findings matters.

## A page with almost nothing

Press Try example.com for a page that exists only as an example. The report counts 0 to fix, 7 to look at and 6 fine. The title "Example Domain" is present. The description, canonical, og:title, og:description, og:image, twitter:card and a main heading are not.

None of the seven stops Google from indexing the page, which is why they are not under Fix. The gaps would show when somebody shares the link: no picture and a guessed summary.

## What lands under Fix

- noindex in the robots tag. The usual story is a site that went live with its test settings. One word keeps the page out of every search engine that respects it.
- No title at all.
- A response such as 404 or 500, since you are then reading the tags of an error page.
- og:image without a full address.
- In pasted HTML: a missing viewport tag, two titles, two canonicals, or JSON-LD that is not valid JSON.

Look at holds things that are often fine. A canonical that names a different address is correct on a duplicate and a mistake on the page you want found. Two H1 headings are allowed. Only you know which case it is.

## Live address or pasted HTML?

A live check goes through our server, sopkit-api.campusloop.space, because browsers do not let one website read another. The server receives the address you type, fetches the page, and returns the values from its /v1/net/meta endpoint. It follows up to 5 redirects, waits up to 12 seconds for each, reads the first megabyte of HTML and allows 30 checks a minute. Private and local addresses are refused.

Pasted HTML stays in your browser. It also gives a fuller report, adding viewport, language, character set, JSON-LD types, hreflang and duplicate tags.

## When the report and the page disagree

The checker reads the HTML as it is delivered and does not run JavaScript. If a site adds its title or description with a script, they will be missing here. Google does run scripts, but later, and services that build link previews may not. To see the finished page, copy the outer HTML from your browser's developer tools and paste it.

Three other limits:

- A noindex sent as an X-Robots-Tag header is not shown. Look in the Network panel for that.
- Some sites turn away automated visitors, and the check then fails or shows a "please verify" page.
- In a live check, images with an empty alt are counted together with those that have none. Paste mode tells them apart.`,
	features: [
		"Reads title, description, canonical, robots, four social tags, H1 and H2 counts and image alt text",
		"Measures title and description width as a search result would",
		"Sorts findings into Fix, Look at and Fine, each with a reason",
		"Shows redirects and the final address",
		"Paste mode for unpublished pages, with extra checks",
		"Copies the report as text or as a Markdown table",
	],
	howToUse: {
		name: "How to check the meta tags of a page",
		steps: [
			{ name: "Give the page", text: "Type its address under Live address, or open Paste HTML and insert the page source." },
			{ name: "Run it", text: "Press Check tags. A live check usually takes a few seconds." },
			{ name: "Begin with Fix", text: "Handle those first, then decide which lines under Look at apply to your page." },
			{ name: "Pass it on", text: "Use Copy report for an email, or Copy as Markdown for an issue tracker." },
		],
	},
	faqs: [
		{ question: "Can this tell me my Google ranking?", answer: "No. It reads the tags in a page. For positions and clicks on your own site, use Google Search Console, which is free and has the real figures." },
		{ question: "How do I see a page's meta tags without a tool?", answer: "Right-click the page, choose View page source and search for <title or <meta. This checker saves you the search and explains the values." },
		{ question: "Why does it say my description is missing when I set one?", answer: "Either your site adds it with JavaScript, a cache is still serving the old page, or the plugin saved it on another page. View the page source to find out which." },
		{ question: "Is a missing canonical tag a problem?", answer: "Usually not for a page with a single address. It helps when the same content opens with parameters, with and without www, or in several categories." },
		{ question: "Is the address I enter stored?", answer: "The page keeps no history of your checks. The address does reach our server, which needs it to fetch the page, so use Paste HTML for anything private." },
		{ question: "Does a perfect report mean better rankings?", answer: "No. It means nothing in the tags is holding the page back. Whether it ranks depends mostly on how well the page answers the search." },
	],
	seoDescription: "Check any page's title, description, canonical, robots and Open Graph tags by URL or pasted HTML. Finds noindex and duplicates. Does not show Google rankings.",
};
