import type { ManualToolContent } from "../../tool-manual-content";

// Written from checkRobots() in lib/seo-tools/robots.ts; the worked example was run through it.
// Sources: rfc-editor.org/rfc/rfc9309, developers.google.com/crawling/docs/robots-txt/robots-txt-spec,
// developers.google.com/crawling/docs/crawlers-fetchers/google-special-case-crawlers
export const content: ManualToolContent = {
	whatItIs: `Paste a robots.txt file, name a crawler and give an address, and this tester says whether the crawler may fetch it and which line decided. It applies RFC 9309, the robots.txt standard, together with Google's published reading of it.

## Which rule wins

The order of the lines means nothing. A crawler compares the address with every rule in its group and obeys the one with the longest path. If an Allow and a Disallow are equally long, Allow wins. If no rule matches, the address is open.

Two signs have a special meaning in a path:

- An asterisk stands for any run of characters, including none.
- A dollar sign at the end means that the address must stop there.

Capitals count in paths, so /Photos/ and /photos/ are different places. They do not count in crawler names.

## An example with a surprise

Take these three lines:

- User-agent: *
- Disallow: /shop/
- Allow: /shop/*.pdf$

For Googlebot and /shop/catalogue.pdf the answer is allowed. The Allow path has 12 characters and beats the 6 of /shop/. Add a query string, /shop/catalogue.pdf?v=2, and the answer turns to blocked. The dollar sign demands that the address end in .pdf, so the Allow line no longer matches and the short rule is left alone.

## Which group is read

A crawler obeys one set of rules, not the sum of all of them. It looks for its own name first and falls back to the asterisk group only if it finds none. When a file has a group for Googlebot, the asterisk rules no longer apply to Googlebot at all. Two groups that carry the same name are joined.

Some names have a second choice. Googlebot-News and Googlebot-Image follow the Googlebot group when the file does not name them. AdsBot-Google works the other way: it ignores the asterisk and must be named.

## What the answer does not cover

- Blocking is not hiding. Google can still list a blocked address, without a description, when other pages link to it. To keep a page out of results, let it be crawled and give it a noindex tag.
- The file counts for one host, protocol and port. Rules at example.com say nothing about shop.example.com.
- Google caches the file for up to 24 hours, so a change is not felt at once.
- A crawler that does not wish to obey can ignore the file. It is a request, not a lock.

The tester reads only what you paste. It does not fetch the live file, which means you can try a new version before you upload it.`,
	features: [
		"Longest matching rule wins and Allow wins a tie, as in RFC 9309",
		"Handles * and $ as well as percent-encoded and non-English paths",
		"Picks the group by crawler name and reports which one it used",
		"Knows the second names Google's crawlers fall back to, such as Googlebot-News to Googlebot",
		"Shows the deciding line with its number and the rules that lost",
		"Points out lines that crawlers skip, such as misspelled directives",
	],
	howToUse: {
		name: "How to test a URL against robots.txt",
		steps: [
			{ name: "Paste the file", text: "Open yoursite.com/robots.txt, copy everything and put it in Contents of robots.txt." },
			{ name: "Name the crawler", text: "Write the product name in Crawler name, for example Googlebot, Bingbot or GPTBot. A full user-agent string is not needed." },
			{ name: "Give the address", text: "Enter a full URL or only its path, with the query string if there is one." },
			{ name: "Test", text: "Press Test address and read the deciding rule. Change the file and test again until every important address gives the answer you want." },
		],
	},
	faqs: [
		{ question: "Does the order of rules in robots.txt matter?", answer: "No. The longest matching path decides, wherever it stands in the group. RFC 9309 and Google agree on this. Only a crawler that follows neither would read the lines from top to bottom." },
		{ question: "Is an empty Disallow line the same as blocking everything?", answer: "The opposite. Disallow with nothing after it blocks nothing. Disallow: / blocks the whole host." },
		{ question: "Why does my Crawl-delay line have no effect?", answer: "Google does not support it, and it is not part of RFC 9309. Some other crawlers read it, Anthropic's among them." },
		{ question: "What happens if robots.txt is missing?", answer: "A 404 means that everything may be crawled. A server error is different: Google treats a 5xx answer as a reason to stop crawling for a while." },
		{ question: "Can I block ChatGPT or Claude with robots.txt?", answer: "You can ask their crawlers to stay away by naming them, for example GPTBot and ClaudeBot. Put the name in Crawler name here to confirm that your group is written correctly." },
		{ question: "Is there a size limit?", answer: "Google reads the first 500 KiB of the file and ignores the rest." },
	],
	seoDescription: "Test a URL against robots.txt with RFC 9309 rules: longest match wins, * and $ work, the right crawler group is chosen. See which line blocks or allows it.",
};
