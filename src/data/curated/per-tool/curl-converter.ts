import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste a curl command and get the same request as fetch, axios, Python requests or HTTPie code. Commands copied from the browser's developer tools work, including the long ones with a dozen headers.

## Example

curl 'https://example.com/api/items' -H 'Accept: application/json' --json '{"name": "Notebook"}'

becomes a fetch call with method POST, two headers and a body of JSON.stringify({ "name": "Notebook" }). Nobody typed POST or Content-Type here. Curl adds both by itself when --json is used, and code that leaves them out does something else. The converter knows these rules.

## The rules curl applies silently

- A body with -d means POST, unless -X says otherwise
- -d also sets Content-Type to application/x-www-form-urlencoded
- With -G the data moves into the address and the method is GET
- -u name:password becomes a Basic Authorization header
- Several -d parts are joined with &
- -I sends HEAD

## Quotes and line ends

Single quotes, double quotes, $'...' strings and backslashes at the end of a line are read as a shell reads them. A command copied "as cURL (cmd)" on Windows uses other quoting, so choose the bash version in the menu of the developer tools.

## Before you paste the code

Commands from the developer tools contain your session cookie and tokens. The conversion stays in your browser, but the code you copy still holds them. Remove them before you put it into a ticket or a repository.

Code that runs in a web page is also limited in ways curl is not. A browser refuses to set headers such as Cookie, Host and User-Agent, and the other site must allow the request through CORS. A request that works in curl and fails in fetch usually fails for that reason. In Node.js and Python there is no such limit.`,
	features: [
		"Reads commands copied from Chrome, Edge and Firefox",
		"Writes fetch, axios, Python requests, HTTPie or a tidy curl command",
		"Applies curl's own defaults for method and Content-Type",
		"Understands shell quoting and commands over several lines",
		"Nothing is sent: the tool only reads the text",
	],
	howToUse: {
		name: "How to convert a curl command",
		steps: [
			{ name: "Copy the command", text: "In the developer tools, open Network, right-click the request and choose Copy, then Copy as cURL (bash)." },
			{ name: "Paste it", text: "Put it into Input." },
			{ name: "Choose the target", text: "Set Convert to." },
			{ name: "Run and check", text: "Press Run, then compare the method, the headers and the body." },
		],
	},
	faqs: [
		{ question: "Does the tool send my request?", answer: "No. It rewrites the text and contacts nobody." },
		{ question: "Why does fetch fail with a CORS error when curl works?", answer: "Browsers ask the other server for permission, curl does not. Call the API from your own server, or ask its owner to allow your site." },
		{ question: "Are file uploads supported?", answer: "A form with -F is converted, but the file itself has to be opened by your code. Fill in that part yourself." },
		{ question: "What does -k do in the result?", answer: "It switches off the certificate check, which a browser does not allow. Repair the certificate rather than copying that option." },
	],
	seoDescription: "Turn a curl command into fetch, axios, Python requests or HTTPie code. Keeps method, headers and body right, including what curl adds silently.",
};
