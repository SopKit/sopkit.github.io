import type { ManualToolContent } from "../../tool-manual-content";

// Written from the http-client engine and src/lib/dev/http-send.ts, tested in tests/unit/url-net-tools.test.ts and against jsonplaceholder.typicode.com.
// Sources: fetch.spec.whatwg.org (forbidden request headers, CORS), developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS
export const content: ManualToolContent = {
	whatItIs: `Send a GET, POST, PUT, PATCH, DELETE, HEAD or OPTIONS request to an API and read the status, the headers and the body. There is nothing to install, but there is one limit you should know first: it reaches only servers that allow requests from web pages.

## The limit is called CORS

Your browser sends the request itself, straight from your device to the address you enter. For your protection, a browser shows a page the answer of another site only if that site agrees, with the header Access-Control-Allow-Origin. Many public APIs send it. Ordinary websites and most company APIs do not.

If the header is missing, the request fails here although the API is fine. The browser does not even tell the page why, so the error names CORS first and the other possible causes after it. Postman, curl and your own server do not have this rule. To test an API without CORS, use one of those.

## A request to try

https://jsonplaceholder.typicode.com/posts/1 is a public test API with made-up data. With GET, the answer is "HTTP 200", 292 bytes, and a JSON object with userId, id, title and body, which is indented for reading.

Now send a POST to https://jsonplaceholder.typicode.com/posts with the body {"title": "Test"}. The answer is 201, but a note says that the body looks like JSON and went out as plain text. Add the header line Content-Type: application/json. Forgetting that line is one of the most common reasons for an error 400 or 415 from a real API.

## What the browser changes

- Cookies are not sent, and a Cookie line is left out. The same applies to Host, Origin, Referer and a few more that only the browser may set. A note names each one.
- GET and HEAD go out without a body, even if you filled one in.
- Of the response headers you see the few that are always readable, such as Content-Type, and those the server releases with Access-Control-Expose-Headers. A missing header here can still have been sent.
- A plain http:// address does not work from this https page, except on your own computer.
- With an Authorization header or a JSON body, the browser first sends an OPTIONS request to ask for permission. If the server answers that one with an error, your real request is never sent.

## Be careful with keys

A token in the header goes only to the server you address, not to SopKit. Still, use a test key when you can, because extensions in your browser may be able to read the page. PUT, PATCH and DELETE change real data, and there is no question before they are sent.

Turn off "Send this request to the URL above" to see the finished request without sending it.`,
	features: [
		"Seven methods, own headers and a request body",
		"Status, time, size, readable headers and body",
		"Indents JSON answers and leaves very long numbers unchanged",
		"Explains a blocked request instead of only \"Failed to fetch\"",
		"Names the headers that the browser refused to send",
		"Preview without sending",
		"Stops waiting after 30 seconds",
	],
	howToUse: {
		name: "How to send an HTTP request from the browser",
		steps: [
			{ name: "Enter the address", text: "Type the full URL with https:// and choose the Method." },
			{ name: "Add the headers", text: "Write one Name: Value per line, for example Authorization: Bearer followed by your token." },
			{ name: "Add a body", text: "For POST, PUT and PATCH, fill in Request body (optional) and set a matching Content-Type." },
			{ name: "Send it", text: "Press Send request and read Status, Headers this page may read and Body." },
		],
	},
	faqs: [
		{ question: "Why does my request work in Postman but not here?", answer: "Postman is a program and not a web page, so CORS does not apply to it. Add an Access-Control-Allow-Origin header on the server, or stay with Postman for this API." },
		{ question: "Can I call an API on localhost?", answer: "Often, if your server sends CORS headers. The browser may first ask for permission to reach your own network, and Safari blocks http://localhost from an https page." },
		{ question: "Does the request go through SopKit's server?", answer: "No. The server you call sees your own IP address, as if you had opened the address yourself." },
		{ question: "Can I upload a file or send form data?", answer: "Text only. For a simple form, write name=value&name2=value2 as the body and add Content-Type: application/x-www-form-urlencoded." },
		{ question: "Are my requests saved?", answer: "No. There is no history and no collection, so copy a request that you want to keep." },
	],
	seoDescription: "Send GET, POST, PUT or DELETE requests from the browser and read status, headers and body. Works with APIs that allow CORS and explains blocked ones.",
};
