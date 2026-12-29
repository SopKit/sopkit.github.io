import type { ManualToolContent } from "../../tool-manual-content";

// Written from UrlCodecTool.tsx and src/lib/text/url-codec.ts. The results below were read from the running page.
// Sources: RFC 3986 section 2, RFC 5849 section 3.6, developer.mozilla.org (encodeURI, encodeURIComponent)
export const content: ManualToolContent = {
	whatItIs: `Type a text or a web address and get it percent-encoded, so that it can go into a link without breaking it. A space becomes %20 or +, an ampersand becomes %26, and you decide which of the three usual kinds of encoding applies.

## One text, three results

Most trouble with encoded links comes from picking the wrong kind. This is what the page makes of "Tom & Jerry: 100% fun?":

- One value: Tom%20%26%20Jerry%3A%20100%25%20fun%3F
- A whole address: Tom%20&%20Jerry:%20100%25%20fun?
- Form data: Tom+%26+Jerry%3A+100%25+fun%3F

"One value" gives what encodeURIComponent gives in JavaScript. Choose it for anything that goes behind an equals sign: a search word, a name, or a complete link that you pass on as a parameter. The signs that hold an address together are encoded as well, so the value cannot be mistaken for the next parameter.

"A whole address" follows the idea of encodeURI. The signs : / ? & = and # stay, because in a complete address they do their job. From https://example.com/search?q=chai tea&city=Pune#top only the space changes. There is one difference to the JavaScript function: encodeURI turns a %20 that is already there into %2520, and this page leaves finished codes alone.

"Form data" is how browsers send the fields of an HTML form.

## %20 or + for a space

Both can mean a space, but not in the same places. The plus sign works only behind the question mark, where servers read the text as form data. In the path it is an ordinary plus: /red+shoes is a page with a + in its name. %20 is understood in both places, so it is the safe choice.

The reverse matters too. A real plus sign has to be written as %2B in a parameter. Otherwise the phone number +44 20 7946 0000 arrives with a space in front and no plus.

## What the codes stand for

The text is turned into UTF-8 bytes, and each byte is written as % with two hexadecimal digits. That is why é gives two codes, %C3%A9, a Hindi letter gives three and an emoji four. English letters, digits and the signs - _ . ~ never need a code.

encodeURIComponent also leaves ! ' ( ) and * as they are, although the URL standard RFC 3986 reserves them. OAuth 1.0 signatures and a few strict servers want them encoded, and there is a switch for that.

## Two things that go wrong

A complete link encoded as one value cannot be opened: a browser does not know what to do with https%3A%2F%2F. The page points this out when you paste a full address in that setting.

Encoding is also not a protection. Anyone can turn it back, so a password in a link stays readable.`,
	features: [
		"Encodes one value, a whole address or form data",
		"Keeps %20 and other codes that a pasted address already has",
		"Writes a space as %20, or as + for form data",
		"Optional codes for ! ' ( ) and *, as OAuth signatures need them",
		"Every language and emoji, as UTF-8",
		"Changes while you type, with copy and a .txt file",
	],
	howToUse: {
		name: "How to URL-encode a text",
		steps: [
			{ name: "Paste it", text: "Put the text into Text or address to encode." },
			{ name: "Say what it is", text: "Under What you encode, choose One value for a parameter, A whole address for a complete link, or Form data for + signs." },
			{ name: "Take the result", text: "Press Copy result under Encoded result and put it into your link." },
		],
	},
	faqs: [
		{ question: "What is the difference between encodeURI and encodeURIComponent?", answer: "encodeURI is for a complete address and leaves : / ? & = # alone. encodeURIComponent is for one piece of it and encodes those signs too. Here they are called A whole address and One value." },
		{ question: "What is %20 in a URL?", answer: "A space. 20 is the hexadecimal number of the space character, which is 32 in decimal." },
		{ question: "How do I put a link inside another link?", answer: "Encode the inner link as One value and place it behind the equals sign, as in ?next=https%3A%2F%2Fexample.com%2Fcart." },
		{ question: "Why do I see %2520?", answer: "An already encoded link went through an encoder again, so the % of %20 was itself turned into %25. Decode it once and encode it only at the last step." },
		{ question: "Do capital letters in the codes matter?", answer: "No, %2f and %2F mean the same. The standard recommends capitals, and those are used here." },
		{ question: "Can I encode a file name for a download link?", answer: "Yes, as One value. Encode only the name and not the folders in front of it, because the slashes between them must stay." },
	],
	seoDescription: "Percent-encode text or a whole address. Choose encodeURIComponent, encodeURI or form data, with spaces as %20 or +, and keep codes that are already there.",
};
