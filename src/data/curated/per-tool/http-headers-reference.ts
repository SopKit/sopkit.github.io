import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Look up what an HTTP header does. Type its name, a part of it or a subject: "cookie" shows Cookie and Set-Cookie, "cache" shows everything that decides about stored copies. Each answer says whether the header belongs to a request, to a response or to both.

## A few headers explain most problems

Content-Type tells the receiver how to read the body. If umlauts or Hindi letters look broken, the charset is missing or wrong.

Cache-Control decides how long a copy may be kept. max-age=3600 means one hour, no-store means never. no-cache is misleading: the copy may be stored but has to be checked before each use.

Set-Cookie should carry Secure, HttpOnly and SameSite for anything that has to do with a login.

Access-Control-Allow-Origin is the header behind the well-known CORS error. The other server has to send it. No setting in your page can replace it.

## Security headers in one place

- Strict-Transport-Security keeps visitors on HTTPS
- Content-Security-Policy limits where scripts and pictures may come from
- X-Content-Type-Options: nosniff stops guessing of file types
- Referrer-Policy limits what other sites learn about the page before
- Permissions-Policy switches off camera, microphone and location where you do not need them

Start Content-Security-Policy in its Report-Only form. A policy that is too strict breaks a page without a visible message.

## Notes about names

Capitals do not matter: content-type and Content-Type are the same, and HTTP/2 sends everything in small letters. New headers of your own no longer need the X- in front. That custom was given up in 2012 with RFC 6648.`,
	features: [
		"Search by name, part of a name or subject, several at once",
		"Says where each header belongs: request, response or both",
		"Example values for the headers people set by hand",
		"Covers caching, cookies, CORS and security",
		"Checked against the IANA list of field names",
	],
	howToUse: {
		name: "How to find a header",
		steps: [
			{ name: "Type a word", text: "Enter a name such as etag, or a subject such as security, cors or cache." },
			{ name: "Run it", text: "Press Run HTTP Headers Reference." },
			{ name: "Look at the direction", text: "Check whether your server or the browser has to send it." },
			{ name: "Test it", text: "Use curl -I with your address to see the headers your server sends." },
		],
	},
	faqs: [
		{ question: "How do I see the headers of a site?", answer: "In the developer tools under Network, select a request and open Headers. On the command line, use curl -I." },
		{ question: "What is the difference between ETag and Last-Modified?", answer: "ETag is a code for one version of a file, Last-Modified is a time in full seconds. ETag also notices two changes within a second." },
		{ question: "Can JavaScript read all response headers?", answer: "For requests to other sites only a few, unless that server lists more in Access-Control-Expose-Headers." },
		{ question: "Which headers can fetch not set?", answer: "Among others Host, Cookie, Origin and Content-Length. The browser fills them in itself." },
	],
	seoDescription: "Look up HTTP headers by name or subject: caching, cookies, CORS, security. Says who sends each header and gives example values.",
};
