import type { ManualToolContent } from "../../tool-manual-content";

// Written from llmsTxt() in lib/engines/seo.js.
// Sources: llmstxt.org and llmstxt.org/changes.html; developers.google.com/search/docs/fundamentals/ai-optimization-guide
export const content: ManualToolContent = {
	whatItIs: `Enter your site's name, a short summary and a list of pages, and download a correctly formatted llms.txt. The file is a proposed way to hand AI assistants a short, readable guide to a site. It is a convention that anyone may ignore, and Google Search does.

## What it does and what it does not

Google's guide for AI features says that its search does not use llms.txt, and that having one neither helps nor harms you. It will not get you into AI Overviews. If a tool or an agency tells you it lifts rankings, ask for evidence.

The file is useful where a program goes looking for it. Coding assistants are the clearest case: a developer points one at a library's llms.txt, and it finds the right manual page without crawling through menus and scripts. Documentation sites, APIs and software products gain the most. For a restaurant or a personal blog, the practical benefit today is close to nothing, although it takes only a few minutes to make.

It is also not a set of permissions. To allow or block AI crawlers you need robots.txt.

## The format in one look

The sample is a bakery with two sections. The finished file starts like this:

- # Example Bakery
- > A bakery in Pune that ships sourdough across India. Prices are in rupees and include GST.
- ## Ordering
- - [Delivery areas and times](https://example.com/delivery): Cities, cut-off times and charges

A title, a quoted summary, headings, and under each heading a list of links with an optional note. Only the title is required by the proposal. You type the pages as name | address | note and the brackets are added for you.

## Choosing what goes in

An assistant has limited room, so a good file is a shortlist and not a second sitemap. Ten to thirty links are plenty for most sites. Pick the pages that answer questions people ask about you: prices, documentation, policies, how to order, contact.

Write the note as if to someone who cannot see the page. "Cities, cut-off times and charges" helps a program decide whether to open the link. "Learn more" does not. Put facts that apply everywhere in the summary, such as the currency or the countries you serve.

The proposal suggests linking to plain Markdown versions of pages where you have them, because they are free of menus and scripts. Ordinary HTML pages are accepted too.

## Putting it online

Save the file as llms.txt and place it at the root of the site, so that it opens at yoursite.com/llms.txt. The proposal also allows one inside a folder, for example for a docs section. Open the address in a private window and check that you see plain text and not your 404 page. Then remember that it exists: a guide with dead links is worse than no guide.`,
	features: [
		"Follows the llms.txt layout: title, summary, sections, annotated links",
		"Pages are typed in a simple name | address | note form",
		"Accepts rows copied from a spreadsheet",
		"Names the line when an address is incomplete",
		"Escapes brackets that would break a link",
		"Downloads a ready llms.txt file",
	],
	howToUse: {
		name: "How to create an llms.txt file",
		steps: [
			{ name: "Name the site", text: "Fill in Site or project name and a One-paragraph summary." },
			{ name: "List the pages", text: "Under Pages, write one per line as name | address | note. Start a section with a line such as ## Ordering." },
			{ name: "Build the file", text: "Press Build llms.txt, read the result and download it." },
			{ name: "Upload", text: "Put the file in the root folder of your site and open yoursite.com/llms.txt to confirm." },
		],
	},
	faqs: [
		{ question: "Does llms.txt help SEO?", answer: "Not on Google, which says that Search does not use the file and that having one makes no difference either way." },
		{ question: "Do ChatGPT, Claude or Gemini read llms.txt?", answer: "An assistant can open the file when a person or an agent points it there. Do not count on an AI service visiting it by itself." },
		{ question: "What is the difference between llms.txt and robots.txt?", answer: "robots.txt tells crawlers what they may fetch. llms.txt recommends what is worth reading and has no power to block anything." },
		{ question: "What is llms-full.txt?", answer: "A companion file some documentation sites publish that contains the full text of their pages. This generator makes only the short index." },
		{ question: "How often should I update it?", answer: "Whenever a listed page moves or its subject changes. If you cannot keep it current, list fewer pages." },
	],
	seoDescription: "Build an llms.txt file from your site name, a summary and a list of pages. Follows the llmstxt.org format. Google Search ignores it; some AI tools read it.",
};
