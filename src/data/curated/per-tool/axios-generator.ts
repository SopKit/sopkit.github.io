import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against the Axios documentation (axios-http.com/docs/req_config,
// /handling_errors) and its source on GitHub. Generated code was parsed by Node.js and
// run against a stand-in for axios, not against a network.
export const content: ManualToolContent = {
	whatItIs: `This generator writes an axios request from a form. You give the address, method, headers and body, and get a complete file: the import line, the config object and a try/catch block that tells a server error from a network failure. Copy it or download it as request.mjs. No request is sent from here.

## Reading the generated config

For a POST to https://example.com/api/items?page=2 the code has five parts worth knowing:

- url without the query string, and params: { page: "2" } beside it. Axios puts the two together and encodes special characters.
- data with your JSON as an object. Axios turns it into text by itself, so there is no JSON.stringify.
- headers as an object.
- timeout: 10000. Axios counts in milliseconds, and its default of 0 means it waits for ever.
- response.data afterwards, which is already parsed.

If one parameter appears twice in the address, such as ids=1&ids=2, it stays in the url. Axios would otherwise write it as ids[]=1&ids[]=2, which many servers read differently.

## Two kinds of failure

Axios rejects the promise for every status outside 200 to 299. In that case error.response exists, and its data usually holds the explanation the API sent. If there is no error.response, nothing came back: the host is wrong, the time ran out, or the browser blocked a cross-origin answer. The catch block prints the useful part in both cases. Clear Add error handling if your project deals with errors in one place, for example in an interceptor.

## import, require or a script tag

Choose what your project uses under Load Axios with. The require form wraps the code in an async function, because CommonJS files cannot use await at the top level. The last choice leaves the import out, for pages that load axios with a script tag. In the other two cases run npm install axios first.

## Do you need axios at all?

Browsers and Node.js have fetch built in, and for a single call it does the job. Axios earns its place when you want shared base addresses, interceptors that add a token to each call, upload progress, or automatic errors on 4xx answers. If none of these apply, the JavaScript Fetch Generator takes the same form and writes code without a dependency.

## Limits

The code is for one request, not an axios.create instance. File uploads with FormData are not covered. In Node.js, change responseType "blob" to "arraybuffer", as the comment in the code says, since blob is for browsers only.`,
	features: [
		"Complete file with import or require, ready to run after npm install axios",
		"Moves the query string into params, except for repeated names",
		"JSON, form and plain text bodies",
		"Error handling that separates server answers from network failures",
		"Timeout in seconds in the form, milliseconds in the code",
		"Marks headers that browsers refuse to send",
	],
	howToUse: {
		name: "How to generate axios code",
		steps: [
			{ name: "Fill in the request", text: "Enter URL and Method, then one header per line and the body." },
			{ name: "Match your project", text: "Under Load Axios with, choose import, require or none." },
			{ name: "Pick the extras", text: "Decide whether the query string moves into params and whether you want the try/catch block." },
			{ name: "Generate", text: "Press Generate Axios code and copy the result, or download the file and start it with node." },
		],
	},
	faqs: [
		{ question: "What is the difference between data and params in axios?", answer: "params goes into the address after the question mark. data is the body, so it is for POST, PUT and PATCH." },
		{ question: "How do I send form data instead of JSON?", answer: "Set Body type to Form fields. The code then passes a URLSearchParams object, and axios sets the form Content-Type." },
		{ question: "How do I add a token to every request?", answer: "Create an instance with axios.create and set the header there or in a request interceptor. This page writes the header into the single call." },
		{ question: "Why does axios throw on 404 when fetch does not?", answer: "Its validateStatus option accepts 200 to 299 by default. Set validateStatus: () => true in the config if you want to check the number yourself." },
		{ question: "Can I use the code in React?", answer: "Yes. Put it into an event handler or an effect, inside an async function, and store response.data in state." },
	],
	seoDescription: "Write axios code from a form: import or require, params, headers, body, timeout and error handling. JSON, form and text bodies supported.",
};
