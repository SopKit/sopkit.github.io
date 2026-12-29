import type { ManualToolContent } from "../../tool-manual-content";

// Written from HtaccessGenerator.tsx and lib/seo-tools/redirect-rules.ts, tested in tests/unit/htaccess-redirect-generator.test.ts.
// Sources: httpd.apache.org/docs/2.4/mod/mod_alias.html, /rewrite/remapping.html, /rewrite/htaccess.html;
// developers.google.com/search/docs/crawling-indexing/301-redirects and /site-move-with-url-changes
export const content: ManualToolContent = {
	whatItIs: `List your old and new addresses, one pair on each line, and copy the redirect rules for your .htaccess file. There are also ready rules to force HTTPS, to choose between www and non-www, and to move a whole domain.

The file is read by Apache and LiteSpeed, which much shared hosting uses. Nginx ignores it. OpenLiteSpeed, the free edition, documents support for rewrite rules only, so test the RedirectMatch lines there before relying on them.

## Three old addresses, two kinds of rule

The sample list contains these moves:

- /old-price-list to /pricing
- /2019/diwali-sale.html to https://example.com/offers
- /shop?id=42 to /products/brass-lamp

The first two become RedirectMatch lines. The third becomes a RewriteCond and a RewriteRule, because Apache's simple Redirect only sees the path and never the part after the question mark. A hand-written "Redirect 301 /shop?id=42" is accepted without complaint and does nothing, which makes it one of the most confusing failures in this file.

## One page or everything below it?

Apache's own Redirect matches the beginning of a path. "Redirect 301 /blog /news" also sends /blog/2024/tips to /news/2024/tips. That is right for a renamed folder and wrong for a single page.

So the rules made here match one address exactly, with or without a slash at the end. Turn on Include everything below each path when you do want the whole folder. Longer paths are then written first, since Apache stops at the first line that fits.

## 301, 302, 307 or 308?

- 301: the page has moved for good. Search engines pass its standing to the new address.
- 302: a temporary detour. The old address stays in search results.
- 308 and 307: the same two meanings, but a submitted form keeps its data on the way.

Start with 302 while you test. Browsers remember a 301 and may repeat a wrong one from memory after you have corrected the file. Try the final version in a private window.

Google recommends keeping redirects for at least a year after a move. It also advises against sending many old pages to the home page, which it may treat as missing pages. Redirect each one to its closest match.

## Chains and loops

If /a goes to /b and /b goes to /c, a visitor makes two trips. The generator points out such chains, so that you can send /a straight to /c. It refuses an address that redirects to itself and a folder redirected into its own subfolder. It sees only the lines you paste, not the rules already in your file or made by a plugin.

"Too many redirects" after adding the HTTPS rule usually means a proxy such as Cloudflare talks to your server over plain HTTP. Turn on the proxy option and the rule asks how the visitor connected instead.

## Before you save

- Download a copy of the current .htaccess. One bad character can turn the whole site into a 500 error, and restoring the copy fixes it at once.
- In WordPress, paste above the line # BEGIN WordPress. The section below it is rewritten by WordPress itself.
- Open two or three of the old addresses and check where you land.`,
	features: [
		"Redirects many pages at once, including two columns pasted from a spreadsheet",
		"Handles addresses with a query string, which a plain Redirect cannot",
		"Exact page or whole folder, as you choose",
		"HTTPS, www and domain-move rules, with a version for sites behind a proxy",
		"Warns about loops, chains, repeated lines and # addresses",
		"Status codes 301, 302, 307 and 308",
	],
	howToUse: {
		name: "How to create .htaccess redirects",
		steps: [
			{ name: "Pick the job", text: "Choose Pages, HTTPS, www or New domain." },
			{ name: "Enter the addresses", text: "Under Pages, type the old path, a space and the new address, one pair on each line." },
			{ name: "Set the type", text: "Choose Redirect type: 302 for testing, 301 when it works." },
			{ name: "Read the notes", text: "Lines under To fix were left out of the rules. Worth checking lists chains and other risks." },
			{ name: "Install", text: "Press Copy rules, back up your .htaccess, paste the rules near the top and test in a private window." },
		],
	},
	faqs: [
		{ question: "Where is the .htaccess file?", answer: "In the folder that holds your website, often public_html. Its name starts with a dot, so turn on hidden files in your hosting file manager; if there is none, create a plain text file with that exact name." },
		{ question: "Why is my redirect not working?", answer: "Check that the server is Apache or LiteSpeed, that the path starts with a slash and matches capitals exactly, and that no earlier rule catches it. Then test in a private window, because browsers store old 301s." },
		{ question: "Do 301 redirects hurt SEO?", answer: "No. Google treats a permanent redirect as a signal that the new address should take the old one's place. Keep it for at least a year." },
		{ question: "How do I redirect my whole site to a new domain?", answer: "Open New domain, enter both names and leave Keep the path on. Put the rules in the .htaccess of the old site, which must stay online with a valid certificate." },
		{ question: "Can I redirect an address that contains a #?", answer: "Not on the server. The browser keeps the part after # to itself, so only JavaScript on the page can act on it." },
		{ question: "Can I use these rules on Nginx?", answer: "No. Nginx needs return or rewrite lines in its own configuration file." },
	],
	seoDescription: "Make 301 and 302 redirect rules for .htaccess from a list of old and new addresses. Handles ? queries, HTTPS, www and domain moves. Apache and LiteSpeed.",
};
