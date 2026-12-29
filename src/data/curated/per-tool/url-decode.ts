import type { ManualToolContent } from "../../tool-manual-content";

// Written from UrlCodecTool.tsx and src/lib/text/url-codec.ts. Every result below was read from the running page.
export const content: ManualToolContent = {
	whatItIs: `Paste a link full of signs like %3A and %20 and read it as normal text. If the link has parameters, each one is also listed on its own line.

## Reading a tracking or login link

Here is the end of a link as it often looks in an e-mail:

https%3A%2F%2Fexample.com%2Fpay%3Famount%3D500%26note%3Drent%2520June

It decodes to https://example.com/pay?amount=500&note=rent%20June. One code is left, and the page says why: the text was encoded twice. Press "Use as input" and the note becomes "rent June". A link that passed through several services can need the button more than once.

This is a good habit before you click. The address you see in an e-mail is often a redirect, and the real target stands encoded behind a parameter such as url= or next=.

## When the codes are broken

Many decoders stop with "URI malformed" as soon as one % does not fit. In "Save 20% today%21" the first percent sign is only a percent sign. Here the rest is still decoded, to "Save 20% today!", and a note tells you how many signs were left as they were.

A second common case is old text. A page from before UTF-8 wrote café as caf%E9, with one code where UTF-8 has two. A code like that is read as Windows-1252, the usual character set of western Windows systems, and the note names the codes concerned. For old pages in Russian, Hindi or Japanese that guess gives wrong letters.

If a link was cut off in a chat or a log, its last letter may be incomplete. The half-finished code then appears in a note or stays visible in the text, and nothing before it is lost.

## The plus sign

Behind the question mark, + usually means a space, so C%2B%2B+in+a+week is "C++ in a week". In a path, or in text that never was form data, a plus is a plus. Turn off "Read + as a space" for those. Base64 text is one example: it contains real plus signs, and turning them into spaces destroys it.

## What decoding does not do

It does not open or follow the link, and it cannot shorten a chain of redirects to its end. Short links such as bit.ly/abc contain no hidden address at all: the target is stored on the server of the service.`,
	features: [
		"Decodes a whole link or any part of it",
		"Lists the parameters of the address on separate lines",
		"Keeps going after a stray % and says how many there were",
		"Notices text that was encoded twice",
		"Reads old single-byte codes such as %E9 as Windows-1252, with a note",
		"Plus signs as spaces or as plus signs",
	],
	howToUse: {
		name: "How to decode a URL",
		steps: [
			{ name: "Paste the link", text: "Put it into Encoded text or address. You can also paste one parameter only." },
			{ name: "Check the plus signs", text: "Leave Read + as a space on for links. Turn it off if the text has real plus signs." },
			{ name: "Read the notes", text: "They say if a code was broken or if the text is still encoded." },
			{ name: "Decode again if needed", text: "Press Use as input to take the result as the next input." },
		],
	},
	faqs: [
		{ question: "What does %3A%2F%2F mean?", answer: "It is ://. %3A is a colon and %2F is a slash, so https%3A%2F%2F is the start of an ordinary web address." },
		{ question: "Why does my program say \"URI malformed\"?", answer: "decodeURIComponent in JavaScript refuses the whole text when one % has no two hexadecimal digits behind it, or when the bytes are not valid UTF-8. This page decodes what it can and lists the rest." },
		{ question: "Is it safe to paste a suspicious link here?", answer: "Yes. The text is only decoded and never opened. Links with a token or a reset code still give access to an account, so do not post the result anywhere." },
		{ question: "How do I decode %D8%A7 or other non-English text?", answer: "Nothing has to be set. UTF-8 is tried first, which covers Arabic, Hindi, Chinese and every other script." },
		{ question: "How do I decode a link in Python or JavaScript?", answer: "Use urllib.parse.unquote_plus(text) in Python and decodeURIComponent(text) in JavaScript. The JavaScript function does not turn + into a space." },
	],
	seoDescription: "Decode %20, %3A and other codes in a link to plain text. Broken % signs do not stop it, double encoding is pointed out and parameters are listed.",
};
