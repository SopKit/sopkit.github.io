import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Enter a status code and read what it means, or enter a group such as 4xx to see all of its codes. Words work too: "redirect" lists every code that sends the browser to another address.

## Five groups

- 1xx: the server has the request and goes on
- 2xx: it worked
- 3xx: look somewhere else
- 4xx: something is wrong with the request
- 5xx: something is wrong with the server

A program that meets a code it does not know should treat it like the first code of its group. An unknown 4-something counts as 400.

## Pairs that are often mixed up

401 and 403. 401 means "I do not know who you are", so logging in may help. 403 means "I know, and you may not", so it will not.

301 and 302. 301 is permanent, and browsers and search engines remember the new address. 302 is for now. Both allow the browser to change POST into GET. 308 and 307 are the versions that keep the method.

404 and 410. 404 says that nothing is here. 410 says that something was here and is gone for good.

502, 503 and 504. 502 means that a server behind the front server gave a broken answer. 504 means that it gave none in time. 503 means overload or maintenance and may name a time to come back in the Retry-After header.

## Seeing the code of a page

Open the developer tools, choose Network and load the page again. The first line shows the status. On the command line, curl -I followed by the address prints it. Pages that show an error text but send 200 are called soft 404 errors. Search engines keep them in the index longer than you want.`,
	features: [
		"All codes of the IANA register with a plain sentence for each",
		"Search by number, by group such as 5xx or by word",
		"Says what a visitor or a developer can do about it",
		"Several codes at once",
		"No page to scroll through: only what you asked for appears",
	],
	howToUse: {
		name: "How to look up a status code",
		steps: [
			{ name: "Enter the code", text: "Type 404, a group such as 3xx or a word such as cache." },
			{ name: "Run it", text: "Press Run HTTP Status." },
			{ name: "Read the group line", text: "It tells you whether the request or the server is at fault." },
			{ name: "Compare", text: "Enter two codes on two lines to see the difference." },
		],
	},
	faqs: [
		{ question: "What does error 500 mean?", answer: "The program on the server stopped with an error. Only the owner of the site can repair it, and the reason is in the server log." },
		{ question: "What is 429?", answer: "Too many requests in a short time. Wait as long as the Retry-After header says and send fewer." },
		{ question: "Is 304 an error?", answer: "No. It tells the browser that its stored copy is still good, which saves the download." },
		{ question: "What is the difference between 400 and 422?", answer: "400 means that the request cannot be read. 422 means that it can be read but its content breaks a rule." },
	],
	seoDescription: "Look up HTTP status codes by number, group or word. Clear answers for 401 and 403, 301 and 308, 502 and 504, with what to do about each.",
};
