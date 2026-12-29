import type { ManualToolContent } from "../../tool-manual-content";

// Written from UrlParserTool.tsx and src/lib/text/url-parts.ts, tested in tests/unit/url-net-tools.test.ts.
// Source for the terms: url.spec.whatwg.org, RFC 3986 section 3
export const content: ManualToolContent = {
	whatItIs: `Paste a web address to see its scheme, host, port, path, query and fragment separately, with the parameters decoded underneath. The address is taken apart by the URL parser of your own browser, so you see exactly where the browser would go.

## The parts of an address

In https://shop.example.com:8443/shoes/men?size=7#reviews the pieces are:

- https is the scheme. It decides how the browser talks to the server.
- shop.example.com is the host, the machine that gets the request.
- 8443 is the port. It is rarely written, because https has 443 as its default and http has 80.
- /shoes/men is the path, the page on that host.
- ?size=7 is the query, with details for the server.
- #reviews is the fragment. The browser keeps it to itself and scrolls to that place. The server never sees it.

Scheme, host and port together are the origin. Two pages with the same origin may read each other's data, and a different port is already enough to separate them. If a script fails with a CORS error, compare the origins first.

## Finding out where a link really leads

Take this address:

https://www.mybank.example@login.attacker.example/verify?id=7&id=8&back=%2Fhome#step2

It looks like a bank at first sight. The result shows www.mybank.example as "User name" and login.attacker.example as "Host", because everything in front of an @ is a login name and not a site. Phishing mails use this trick.

Letters are the second trick. A Cyrillic а looks the same as a Latin a, and browsers send such names in a coded form that begins with xn--. The page shows both forms and warns you. A normal German or Hindi domain gets the same warning, so read it as a request to look closely, not as proof of fraud.

## Repeated and strange parameters

The example has id twice. Whether a server takes 7, 8 or both depends on its programming language, so a repeated name is worth knowing about when a filter or a login behaves oddly. The list keeps the order of the address.

## If nothing is recognised

An address without a scheme, such as example.com/page, is read as https and marked with a note. A single word, a space inside the site name or a port above 65535 brings a message instead of a result. A path on its own, such as /shoes?size=7, is not an address, since the host is missing.

The page looks only at the text. It does not check if the site exists, if the certificate is valid or if the page is harmless.`,
	features: [
		"Scheme, user name, password, host, port, origin, path, query and fragment",
		"Every parameter decoded, in its original order, with its own copy button",
		"Points out a login name in front of the host, a common phishing trick",
		"Shows xn-- names as people see them",
		"Says when the browser would write the address differently",
		"Copies all parts as JSON",
	],
	howToUse: {
		name: "How to split a URL into its parts",
		steps: [
			{ name: "Paste the address", text: "Put it into Web address. It is read and not opened." },
			{ name: "Look at the host", text: "Under Parts, the Host line is the site that would answer." },
			{ name: "Read the parameters", text: "Parameters, decoded lists each name and value. The icon next to a value copies it." },
			{ name: "Use it in code", text: "Copy as JSON gives the same names as the URL object in JavaScript, plus the list of parameters." },
		],
	},
	faqs: [
		{ question: "What is the difference between host, domain and origin?", answer: "The host is the complete name, such as shop.example.com. The domain usually means the registered part, example.com. The origin adds the scheme and the port." },
		{ question: "Why is the port shown when my address has none?", answer: "Each scheme has a default. The hint next to it says that the number was not written." },
		{ question: "Is the part after # sent to the website?", answer: "Not in the request. Scripts on the page can still read it, and many apps use it to store the current view." },
		{ question: "How do I parse a URL in JavaScript?", answer: "new URL(text) gives an object with hostname, pathname, search and hash, and url.searchParams reads the parameters. This page uses the same function." },
		{ question: "Does it work with mailto: or tel: links?", answer: "Yes, but they have no host, so you mostly see the scheme and the path." },
		{ question: "Are capital letters in an address important?", answer: "Not in the scheme and the host, which the browser changes to lower case. In the path and the query they can be, and that depends on the server." },
	],
	seoDescription: "Split a URL into scheme, host, port, path, query and fragment, with parameters decoded. Warns when a login name before @ hides the real site.",
};
