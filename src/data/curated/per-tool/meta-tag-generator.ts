import type { ManualToolContent } from "../../tool-manual-content";

// Written from MetaTagGenerator.tsx and buildMetaTags() in lib/seo-tools/head-tags.ts.
// Sources: developers.google.com/search/docs/crawling-indexing/special-tags, /consolidate-duplicate-urls, /robots-meta-tag
export const content: ManualToolContent = {
	whatItIs: `Fill in a page's title, description and address, and copy the finished tags for its head section. The code covers what a normal page needs: charset, viewport, title, description, canonical, robots and the tags that shape a shared link.

Meta tags have a reputation for magic that they do not deserve. Here is what each one does now.

## Tag by tag

- title. The text of the browser tab, and the main source for the blue link in search results. Every page needs its own.
- meta description. A summary that Google may show under the link. It does not decide where the page ranks, and Google often picks text from the page instead.
- canonical. Says which address you prefer when one page opens at several, such as with and without tracking parameters. A strong hint, not an order.
- robots. Only needed when you want to restrict something. "noindex" keeps the page out of results. "index, follow" is what happens with no tag at all, so the generator leaves it out.
- viewport. Makes phones use their real width instead of a shrunken desktop page.
- charset. Tells the browser how to read the letters. Without it, a rupee sign or an accented name can turn into odd symbols.
- keywords. Google Search ignores it completely and has said so in its documentation. The box is there because some old systems still ask for it.
- og and twitter tags. For chat apps and social networks. They have no job in search ranking.

## A quotation mark can break a page

The sample title is How to Fix a "No Signal" Screen on a TV. Inside a title element the quotes are harmless. Inside content="..." the first one would end the attribute early and the shared title would become "How to Fix a". So the og:title line is written with &quot; in place of each mark, and the same is done for ampersands and angle brackets. If you type tags by hand, this is the mistake to look for.

## Noindex and canonical together

Avoid asking for both on one page. A canonical says "count this page as that one", and noindex says "forget this page". The generator warns you when both are filled in. For a duplicate, use the canonical alone. For a thank-you page or a private offer, use noindex alone.

Blocking a page in robots.txt is a third thing. If crawlers may not open the page, they cannot see its noindex, and the address can still turn up in results.

## Where to paste it

Between <head> and </head>, with the charset line first, because browsers look for it only near the top of the file. In WordPress, Shopify or Wix, use the SEO fields of the page or your SEO plugin instead. Pasting a second set of tags beside the ones the system writes leaves two titles and two descriptions, and you cannot be sure which is read.`,
	features: [
		"Title, description, canonical, robots, viewport and charset in one block",
		"Open Graph tags that reuse your title and description, or take different ones",
		"Escapes quotes, ampersands and angle brackets",
		"Leaves out empty tags and the needless index, follow",
		"Warns about relative addresses and about noindex beside a canonical",
		"Shows the width of the title and description while you type",
	],
	howToUse: {
		name: "How to generate meta tags for a page",
		steps: [
			{ name: "Describe the page", text: "Enter Page title, Meta description and Page address (canonical)." },
			{ name: "Decide on search", text: "Leave Search engines on the first choice unless the page should stay out of results." },
			{ name: "Set the share details", text: "Add a Preview image address and Site name, or turn off Add tags for shared links." },
			{ name: "Turn off what you have", text: "If your template already contains charset and viewport, switch off Add charset and viewport tags." },
			{ name: "Copy", text: "Press Copy tags and paste the block into the head of the page." },
		],
	},
	faqs: [
		{ question: "Do meta tags help SEO?", answer: "The title does, since it tells people and search engines what the page is. A description can win clicks, robots and canonical control indexing, and the keywords tag does nothing on Google." },
		{ question: "Which meta tags are essential?", answer: "A title, the charset and the viewport on every page. Add a description and, if the page can open at more than one address, a canonical." },
		{ question: "Should I still use meta keywords?", answer: "No. Google says the tag has no effect on indexing or ranking." },
		{ question: "Do I need robots index, follow?", answer: "No. It is the default. A robots tag is only worth adding when it says something different, such as noindex." },
		{ question: "How do I check that my tags work?", answer: "Publish the page, then open View page source and look for them, or run the address through a meta tag checker. Search results change only after the page is crawled again." },
	],
	seoDescription: "Create title, description, canonical, robots and Open Graph tags to paste into your page. Escapes quotes and says which tags Google ignores today.",
};
