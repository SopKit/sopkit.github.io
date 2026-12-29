import type { ManualToolContent } from "../../tool-manual-content";

// Written from buildRobots() in lib/seo-tools/robots.ts.
// Sources: developers.google.com/crawling/docs/robots-txt/robots-txt-spec,
// developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers,
// developers.openai.com/api/docs/bots, support.claude.com article 8896518, support.apple.com/en-us/119829,
// docs.perplexity.ai (PerplexityBot), developers.facebook.com web crawlers page. Read December 2026.
export const content: ManualToolContent = {
	whatItIs: `List the folders that crawlers should leave alone and this page writes a robots.txt file for you to upload to the root of your site. It can also add a separate group that asks AI companies not to use your pages for training.

## Do you need one at all?

Many small sites do not. Without a robots.txt, everything public may be crawled, which is what most sites want. The file earns its place when a crawler wastes time on addresses with no value, such as internal search results, endless filter combinations or a cart.

It is the wrong tool for private pages. Anyone can open the file, so a line such as Disallow: /secret-plans/ advertises the folder. Use a password for that.

## Blocking AI crawlers without leaving search

AI companies use separate names for separate jobs. The AI crawlers list has three settings:

- No special rule. AI crawlers follow the same rules as everyone else.
- Block AI training crawlers. This names GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, meta-externalagent and CCBot. Your pages can still be cited in ChatGPT search or Perplexity.
- Block AI training and AI search crawlers. This adds OAI-SearchBot, Claude-SearchBot, PerplexityBot and meta-webindexer, so your pages may also vanish from the answers of those assistants.

Google-Extended deserves a note. It is not a crawler but a switch that Google reads: blocking it keeps your pages out of Gemini training and does not affect Google Search. Applebot-Extended works in the same way for Apple.

## What the finished file looks like

With /internal/ and /drafts/ to block, /internal/docs/ as an exception and one sitemap, the result is:

- User-agent: *
- Allow: /internal/docs/
- Disallow: /internal/
- Disallow: /drafts/
- a blank line, then Sitemap: https://example.com/sitemap.xml

The exception works because its path is longer than the one it overrules, not because it comes first.

## After you have the file

Save it as robots.txt, in lower case, at the top level of the host: https://example.com/robots.txt. A copy inside a folder is never read, and a subdomain needs its own file. Search engines keep a cached copy for up to a day.

Do not block the CSS and JavaScript your pages load. Google renders pages much as a browser does, and without those files it may misjudge the layout. And do not add a noindex line, because Google does not support one here. Use a robots meta tag in the page.`,
	features: [
		"Block lists and exceptions, one path per line",
		"Ready-made groups for AI training crawlers and AI search crawlers",
		"Rules for every crawler or for the ones you name",
		"One or more Sitemap lines, checked for full addresses",
		"Warnings for rules that block the whole site or have no effect",
		"Download with the exact file name, robots.txt",
	],
	howToUse: {
		name: "How to create a robots.txt file",
		steps: [
			{ name: "List what to block", text: "Write folders in Paths to block, one per line, each starting with a slash. Leave the box empty to block nothing." },
			{ name: "Add exceptions", text: "Put a longer path in Exceptions to allow when part of a blocked folder should stay open." },
			{ name: "Choose what AI crawlers may do", text: "Pick a setting in the AI crawlers list." },
			{ name: "Add your sitemap", text: "Enter its full address, starting with https://." },
			{ name: "Create and upload", text: "Press Create robots.txt, download the file and place it at the root of your site." },
		],
	},
	faqs: [
		{ question: "Will this remove a page from Google?", answer: "No. It stops crawling, not listing, and a blocked page can stay in results as a bare address. Use a noindex tag and leave the page open to crawlers so that they can see it." },
		{ question: "Does blocking GPTBot hide my site from ChatGPT?", answer: "Not from its search feature, which uses OAI-SearchBot. OpenAI also says that pages opened on a user's request may not follow robots.txt." },
		{ question: "Do AI crawlers obey robots.txt?", answer: "The companies named here say that theirs do. The file is voluntary, so an unknown scraper can ignore it. Only a server or firewall rule can enforce a block." },
		{ question: "Should I add Crawl-delay?", answer: "Not for Google, which ignores it. If a different crawler loads your server too heavily, look up whether it documents support for the line first." },
		{ question: "Can I have two robots.txt files?", answer: "One per host. The addresses example.com and blog.example.com each need their own file, and http and https are separate too." },
	],
	seoDescription: "Create a robots.txt file: block folders, allow exceptions, add your sitemap and choose what AI training and AI search crawlers may read. Runs in your browser.",
};
