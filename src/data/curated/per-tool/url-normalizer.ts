import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Write web addresses in one standard form, so that two spellings of the same page can be found as repeats. HTTPS://EXAMPLE.COM:443/docs/../guides becomes https://example.com/guides.

## What is changed

- Protocol and domain in small letters
- The usual port is dropped, :443 for https and :80 for http
- . and .. in the path are resolved
- An empty path becomes /
- Domains with special letters are written as the network uses them: münchen.de becomes xn--mnchen-3ya.de
- %7E becomes ~, since that sign needs no code, and %e2 becomes %E2

None of this changes which page the address opens. The rules come from RFC 3986 and from the URL standard browsers follow.

## What stays, on purpose

/guide and /guide/ can be two pages, and so can http and https, or www and the domain without it. Large and small letters in the path matter on many servers. The order of the parameters after ? can matter as well. A tool that changes these guesses, and sometimes it is wrong.

If you know your site, go further by hand: choose https, choose one form for www, and remove tracking parameters with the URL cleaner. For search engines, a canonical link in the page does this job.

## A typical use

You have two lists of addresses, one from a crawler and one from a log. Put both through this page, then through the tool for repeated lines. What remains are real differences. Paste one address per line, as many as you like.`,
	features: [
		"One address per line, any number",
		"Follows RFC 3986 and the browser standard",
		"Resolves .. and removes standard ports",
		"Makes percent codes uniform",
		"Leaves paths and parameters alone",
	],
	howToUse: {
		name: "How to normalise URLs",
		steps: [
			{ name: "Paste the addresses", text: "One on each line, with http or https." },
			{ name: "Run it", text: "Press Run URL Normalizer." },
			{ name: "Remove repeats", text: "Take the result to the tool for duplicate lines." },
			{ name: "Decide the rest", text: "Unify www and slashes at the end by your own rule." },
		],
	},
	faqs: [
		{ question: "Is the part after # removed?", answer: "No. It is not sent to the server, but it can matter in a web app." },
		{ question: "Why does an address without https fail?", answer: "example.com/a could be many things. Put https:// in front." },
		{ question: "Are spaces allowed?", answer: "They become %20." },
		{ question: "Does the tool open the addresses?", answer: "No. It works on the text only." },
	],
	seoDescription: "Normalise URLs: small letters in the domain, no default port, resolved paths and uniform percent codes after RFC 3986. One address per line.",
};
