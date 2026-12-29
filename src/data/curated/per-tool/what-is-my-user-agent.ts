import type { ManualToolContent } from "../../tool-manual-content";

// Written from UserAgentTool.tsx and src/lib/text/dev/client-hints.ts, tested in tests/unit/url-net-tools.test.ts.
// Sources: chromium.org/updates/ua-reduction, webkit.org/blog/17333, developer.mozilla.org (User-Agent Client Hints API)
export const content: ManualToolContent = {
	whatItIs: `The full User-Agent of your browser is in the box above, ready to copy. Under it, the line is taken apart from left to right, with the meaning of each piece.

## A line, piece by piece

This is Chrome 142 on a Windows computer:

Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36

Six names of browsers and engines appear in it, and only one tells you the browser.

- Mozilla/5.0 is there because, in the 1990s, servers sent their better pages only to browsers of that name.
- (Windows NT 10.0; Win64; x64) is the system. The 10.0 stands for Windows 10 and for Windows 11.
- AppleWebKit/537.36 and (KHTML, like Gecko) are left from the ancestors of the engine. The number has not moved for years.
- Chrome/142.0.0.0 is the true name and main version. The three zeros are fixed.
- Safari/537.36 was added so that sites made for Safari would work.

Each new browser copied the names of the ones before it, so that nobody would shut it out. That is the whole reason for the odd text.

## The second channel: client hints

Chromium browsers have moved the details into separate headers called client hints. The lower panel shows yours. Three of them go to every https site: the brand with its main version, whether it is a phone, and the system. The rest, such as the full version, the processor and the phone model, is sent only when a site asks.

For a developer this explains a common puzzle. The log says "Windows NT 10.0" and nobody can tell Windows 11 from it. The answer is in Sec-CH-UA-Platform-Version, but only if your server asked for it with the Accept-CH header.

One of the brands is nonsense, something like "Not=A?Brand". It is put there on purpose, with a changing spelling, so that programs do not depend on a fixed list. Firefox and Safari have no client hints, and the panel says so.

## What people need it for

A support form asks for it. A site works for a colleague but not for you, and you want to compare the two lines. A firewall or a scraping rule needs the exact text. In each case copy the complete line, since a missing bracket makes it useless for a comparison.

The page reads the text with JavaScript. If an extension or a proxy changes only what goes over the network, a server receives something else than you see here. To see the header itself, open the developer tools with F12, then Network, and look at the request headers of any request.`,
	features: [
		"The complete User-Agent line with a copy button",
		"Explains each piece, including the parts that are frozen",
		"Client hints of Chrome, Edge, Opera and other Chromium browsers",
		"Separates the hints every site gets from those it must ask for",
		"Copies the hints as header lines",
	],
	howToUse: {
		name: "How to find your User-Agent",
		steps: [
			{ name: "Open the page", text: "Use the browser and the device you want to know about." },
			{ name: "Copy the line", text: "Press Copy next to Your User-Agent." },
			{ name: "Read the pieces", text: "The list below the box says what each part means and which numbers are fixed." },
			{ name: "Add the hints", text: "In a Chromium browser, Copy hints gives the headers with the exact version and system." },
		],
	},
	faqs: [
		{ question: "Why does my User-Agent say Mozilla?", answer: "Every browser starts with it for old compatibility. It says nothing about your browser and is not a sign of Firefox." },
		{ question: "Can I change my User-Agent?", answer: "Yes. In Chrome and Edge, open the developer tools, choose Network conditions under More tools and turn off the browser default. It lasts as long as the tools are open." },
		{ question: "Is a User-Agent personal data?", answer: "On its own it is shared by a great many people. Together with your address, language and screen size it can help to recognise a device, which is why browsers have shortened it." },
		{ question: "Where can I read somebody else's User-Agent?", answer: "This page shows only your own. The User-Agent parser takes any line from a log or a report." },
		{ question: "Why is the minor version always 0.0.0?", answer: "Chrome has sent zeros since version 101. The real number is in the hint Sec-CH-UA-Full-Version-List." },
	],
	seoDescription: "Copy the full User-Agent of your browser and see what each piece means. Also shows the client hints that hold the version and system it leaves out.",
};
