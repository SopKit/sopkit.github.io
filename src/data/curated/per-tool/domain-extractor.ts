import type { ManualToolContent } from "../../tool-manual-content";

// Written from EntityExtractorTool.tsx (domain), findDomains and mainDomain in src/lib/text/extract.ts. Results were read from the running page.
// Source: publicsuffix.org (list of 23 December 2026)
export const content: ManualToolContent = {
	whatItIs: `Give it a list of links, e-mail addresses or a mix of both in any text, and it returns the domains, each one once. A switch shortens them to the registered domain, so shop.example.co.uk becomes example.co.uk.

## Host name or registered domain

These are two different answers, and which one you want depends on the job. From the lines

https://www.example.com/a?b=1
https://shop.example.co.uk/x
http://news.example.co.in
ravi@mail.example.co.in
https://asha.github.io/blog

you first get host names: example.com, shop.example.co.uk, news.example.co.in, mail.example.co.in and asha.github.io. Only the www. is gone. That is right for a list of servers, a firewall rule or an audit of subdomains.

Turn on Main domain only and the list becomes example.com, example.co.uk, example.co.in with a count of 2, and asha.github.io. That is the name somebody registered, and the right one for counting companies in a customer list or the sites that link to you.

## Why the last two parts are not enough

Cutting a host name to its last two parts works for .com and fails for .co.uk: every British company would become "co.uk". There is no rule for this, only a list. Browsers use the Public Suffix List, and this page contains its entries for country domains, such as co.in, gov.in, com.au, co.za and ac.jp. Not included are the thousands of city names used in Japan, Norway, Italy and a few other countries, so a name there may come out one part too short.

github.io and about thirty similar hosts are treated the same way, because each customer has a name of their own under them.

## Details worth knowing

- E-mail addresses count too. Turn that off if you only want websites
- müller.de and its technical form xn--mller-kva.de are one domain, shown as müller.de
- Bare names such as status.example.net are found without https://. File names such as notes.txt are not mistaken for domains
- Addresses made of numbers, http://10.0.0.1/, and names without a dot, such as localhost, are left out

The details under each entry say if it came from a link, an address or both. In the CSV file this is a column of its own.`,
	features: [
		"Domains from links, bare names and e-mail addresses",
		"Shortens to the registered domain, also for co.uk, co.in and com.au",
		"Keeps or drops www.",
		"Shows umlauts and Indian scripts instead of xn-- codes",
		"Counts how often each domain occurs",
		"Copy, TXT or CSV",
	],
	howToUse: {
		name: "How to extract domains from URLs",
		steps: [
			{ name: "Paste your list", text: "One link per line, a CSV export or running text all work." },
			{ name: "Choose the form", text: "Turn on Main domain only for registered domains, or leave it off for full host names." },
			{ name: "Leave out what you do not need", text: "Switch off Include domains of e-mail addresses to count websites only." },
			{ name: "Export", text: "Set Order to A to Z and use Copy list or a download." },
		],
	},
	faqs: [
		{ question: "What is the difference between a domain and a subdomain?", answer: "example.com is registered by somebody. blog.example.com is a subdomain that its owner can create without asking anyone." },
		{ question: "Is there an Excel formula for the domain of a URL?", answer: "For full links, =TEXTBEFORE(TEXTAFTER(A1,\"://\"),\"/\",,,1) gives the host name in current versions. Removing subdomains needs a list of endings such as co.uk, which a short formula cannot hold." },
		{ question: "How do I get the company from an e-mail address?", answer: "Turn on Main domain only and paste the addresses. Domains such as gmail.com belong to a mail provider, so leave those out by hand." },
		{ question: "Does it check if the domains exist?", answer: "No. It reads the text and contacts nobody." },
	],
	seoDescription: "Turn links and e-mail addresses into a list of domains without repeats. Shortens shop.example.co.uk to example.co.uk, drops www. and saves TXT or CSV.",
};
