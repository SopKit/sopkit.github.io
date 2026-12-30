import type { ManualToolContent } from "../../tool-manual-content";

// Written from UrlCodecTool.tsx (both directions) and src/lib/text/url-codec.ts. Results were read from the running page.
// Source: RFC 3986 sections 2.1 to 2.4
export const content: ManualToolContent = {
	whatItIs: `Both directions on one page: Encode makes a text safe for a web address, Decode turns the % codes back into letters. Use this page when you have to take a link apart, change something and put it together again.

## Repairing a link step by step

A login link in a log looks like this:

https://example.com/login?next=https%253A%252F%252Fexample.com%252Fcart%253Fid%253D7&name=Asha+Rao

On Decode, the panel Parameters in this address lists name as Asha Rao, while next still reads https%3A%2F%2Fexample.com%2Fcart%3Fid%3D7. The note says that the text was encoded twice. That is the fault: some program encoded a value that had been encoded already, and the visitor lands on an error page and not in the cart.

To build the right link, press Use as input, copy the plain target https://example.com/cart?id=7, switch to Encode and choose One value. The result, https%3A%2F%2Fexample.com%2Fcart%3Fid%3D7, goes back behind next=.

## Encode the parts, then join them

The order matters. Suppose you want to search for "चाय & biscuits" in Pune and you encode the finished address:

https://example.com/search?q=चाय & biscuits&city=Pune

With A whole address, every & stays, because in an address it separates parameters. The server then sees the search word चाय and a second parameter called biscuits. No encoder can know that your first & was meant as a letter. Encode चाय & biscuits as One value, put it into the address, and the & arrives as %26.

The rule in RFC 3986 is the same: encode while you put the address together, decode after you have taken it apart, and never do either twice.

## When only one direction is needed

There is a separate page for each. URL encode explains the three kinds of encoding and when a space is %20 or +. URL decode deals with broken codes and text from before UTF-8. The conversion itself is the same on all three.`,
	features: [
		"Switch between Encode and Decode without losing your text",
		"Encodes one value, a complete address or form data",
		"Shows the parameters of a decoded address on separate lines",
		"Notices double encoding, with one button for the next round",
		"Hindi, Arabic, Chinese and emoji in both directions",
		"Broken % signs are reported and do not stop the rest",
	],
	howToUse: {
		name: "How to encode or decode a URL",
		steps: [
			{ name: "Choose the direction", text: "Press Encode or Decode under Options." },
			{ name: "Paste the text", text: "The result appears below while you type." },
			{ name: "Set the detail", text: "For encoding, say What you encode. For decoding, decide if + is a space." },
			{ name: "Go on from there", text: "Copy result ends the job. Use as input sends the result through again." },
		],
	},
	faqs: [
		{ question: "How can I tell if a text is already encoded?", answer: "Look for a % followed by two of the signs 0 to 9 and A to F, as in %20 or %C3. If you see %25 followed by two more, it was encoded twice." },
		{ question: "Can I decode a link and use the result as a link?", answer: "Often, but not always. If a value contained &, # or a space, the decoded address means something else. Keep the encoded one for clicking and the decoded one for reading." },
		{ question: "Is this the same as Base64?", answer: "No. URL encoding only replaces the signs that would cause trouble, so most of the text stays readable. Base64 rewrites everything, and its +, / and = need URL encoding themselves inside a link." },
		{ question: "Does decoding reveal a password in a link?", answer: "It shows whatever is in the address, because encoding hides nothing. Treat links with a token or a password like the password itself." },
	],
	seoDescription: "Encode a value or a whole web address, or decode one and see its parameters line by line. Finds links that were encoded twice and handles any script.",
};
