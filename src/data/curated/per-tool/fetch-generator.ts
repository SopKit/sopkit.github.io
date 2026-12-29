import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against the WHATWG Fetch standard (forbidden request-headers,
// GET with a body), MDN (Response.ok, AbortSignal.timeout) and nodejs.org.
// Generated code was parsed and run against a stand-in fetch, not a network.
export const content: ManualToolContent = {
	whatItIs: `Fill in an address, method, headers and body, and this page writes the JavaScript fetch call for it, with a timeout and an error check. The code runs as it stands in a browser module and in Node.js 18 or later, with nothing to install. The page only writes the code. It never sends your request.

## What you get for a JSON POST

The form starts with a small order: name Notebook, quantity 2. Generate fetch code turns it into a call with method "POST", a headers object, body: JSON.stringify({ ... }) and signal: AbortSignal.timeout(10000), then:

- if (!response.ok) { throw new Error(...) }
- const data = await response.json();

Content-Type: application/json was not in the headers you typed. It is added when the body type is JSON, because without it fetch labels a string body as plain text and many servers ignore it.

## Four things people trip over

A 404 or 500 is not an error for fetch. The promise only rejects when no answer arrives. That is what the response.ok check is for, and why it is on by default.

fetch has no timeout of its own. Without the signal line, a request to a silent server can hang for minutes. When the time is up, the code throws a TimeoutError.

GET and HEAD cannot have a body. fetch throws a TypeError, so the generator refuses the combination and tells you which methods work.

Some headers belong to the browser. If you enter Cookie, Host, Origin or Referer, the code gets a comment that they only take effect outside a web page.

## Bodies other than JSON

Form fields, one name=value per line, become new URLSearchParams, and fetch sets the matching Content-Type by itself. Two lines with the same name are both kept. Plain text is sent as you typed it.

If a JSON body contains a whole number too long for JavaScript, such as a 19-digit ID, it is written as text and not as an object, so that the last digits do not change.

## Using the result

The code uses await at the top level. That works in a script tag with type="module" and in a file ending in .mjs. For an ordinary script, tick Wrap in an async function.

"Blocked by CORS policy" in the console is not a fault in this code. The other server has to allow your site, and no request option can change that. Calling the API from your own server avoids the rule. The same goes for secret keys: code in a web page can be read by every visitor.`,
	features: [
		"GET, POST, PUT, PATCH, DELETE, HEAD and OPTIONS",
		"JSON, form or plain text bodies, with the right Content-Type",
		"Timeout through AbortSignal.timeout, and a check of the status code",
		"Checks header names, JSON and the address before it writes anything",
		"Reads the answer as JSON, text or a Blob for files",
		"Optional async wrapper for scripts without modules, and a .mjs download",
	],
	howToUse: {
		name: "How to generate a fetch request",
		steps: [
			{ name: "Describe the request", text: "Enter the full address under URL and choose the Method." },
			{ name: "Add headers and body", text: "Write one Name: Value per line under Headers. Paste the body and set Body type." },
			{ name: "Set the behaviour", text: "Choose how to read the response, the timeout in seconds, and whether to stop on 4xx and 5xx answers." },
			{ name: "Generate and test", text: "Press Generate fetch code. To try it at once, open the developer tools on a page of the same site and paste it into the console." },
		],
	},
	faqs: [
		{ question: "How do I send a bearer token with fetch?", answer: "Add the line Authorization: Bearer followed by your token under Headers. It ends up in the headers object." },
		{ question: "How do I send cookies with fetch?", answer: "Requests to your own site include them already. For another site add credentials: \"include\" to the options, and that server must allow it." },
		{ question: "How do I upload a file with fetch?", answer: "Use a FormData object as the body and leave Content-Type out, so that the browser can add the boundary. This generator does not write that form." },
		{ question: "Does fetch work in Node.js?", answer: "Yes, it is built in from version 18. Older versions need a package such as node-fetch." },
		{ question: "Can I start from a curl command?", answer: "Yes, with the cURL Converter, which reads the command and writes code from it." },
	],
	seoDescription: "Write a JavaScript fetch request from a form: method, headers, JSON or form body, timeout and status check. For browsers and Node.js 18+.",
};
