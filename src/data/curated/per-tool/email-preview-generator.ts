import type { ManualToolContent } from "../../tool-manual-content";

// Written from EmailPreviewGenerator.tsx and src/lib/privacy/email-html.ts. CSS supported by Gmail: developers.google.com/workspace/gmail/design/css
export const content: ManualToolContent = {
	whatItIs: `Paste the HTML code of an email and see it at phone and desktop width before you send it. The page also reads the code and points out what Gmail would remove, following Google's own list of supported CSS.

## What you are looking at

The preview is drawn by your browser in a sealed frame, 375 pixels wide for a phone and 700 for a computer. It is good for finding layout faults: a table that does not shrink, a button that runs over the edge, white text on white.

It is not a copy of Outlook or Gmail. No web page can be one. Outlook for Windows used the layout engine of Word for many years, and paid test services run real mail programs on real machines to take their pictures. Use this page while you write the code, then send yourself a real message and open it in the programs your readers use.

## With and without pictures

Pictures are off at first. Many people never load them, and the mail has to work without. In the example you see the words "Example Shop" where the logo would be, because the picture has an alt text. If your mail turns into an empty box here, give the pictures alt texts and move the message into real text.

Switch on Load remote pictures to see the finished look. Your browser then fetches them from the addresses in the code, as a mail program would. If the mail contains a tracking pixel, its owner sees one more open.

## What Gmail does to your code

The checks behind What Gmail would change come from its documentation:

- A <style> block belongs in the head. Inside the body it is removed.
- More than 16,384 characters of styles: the block that goes over the limit is dropped.
- Web fonts, external style sheets and @import are removed.
- A media query written as (width <= 600px) makes Gmail skip the whole block. Write (max-width: 600px).
- Dark mode rules with prefers-color-scheme are ignored.

Two more points come from experience. Very long messages are cut, and senders report the limit at about 102 KB of HTML. A picture with an address such as images/logo.png works on your computer and nowhere else.

## Dark mode

The dark switch puts your mail on a dark background. Text without a colour of its own turns light, and a black logo with a transparent background disappears. That is the most common dark mode fault, and you can find it here. Some mail programs go further and swap the colours of the mail itself. This part cannot be shown, since each does it in its own way and changes it without notice.

## Old rules that still hold

Build the layout with tables, and write the important styles directly into the elements. Keep the width at 600 pixels or less, with max-width:100% for phones. Use fonts that every computer has. The example code follows all of this, so you can take it as a starting point and replace the text.`,
	features: [
		"Phone and desktop width at the press of a tab",
		"Pictures off by default, as many readers see the mail",
		"Dark background test for transparent logos and uncoloured text",
		"Checks the code against Gmail's published CSS rules",
		"Counts pictures without alt text and finds relative addresses",
		"Sealed preview: scripts are removed and nothing is sent to us",
	],
	howToUse: {
		name: "How to preview an HTML email",
		steps: [
			{ name: "Paste the code", text: "Put it into HTML code or plain text, or press Load example to see how it works." },
			{ name: "Change the width", text: "Switch between Phone, 375 px and Desktop, 700 px." },
			{ name: "Test the hard cases", text: "Turn on Dark background, and compare the mail with and without Load remote pictures." },
			{ name: "Fix the code", text: "Work through What Gmail would change, then send a test to your own accounts." },
		],
	},
	faqs: [
		{ question: "Can I see how my email looks in Outlook?", answer: "Not here. Outlook draws mail with its own engine, so only Outlook itself or a paid screenshot service shows the truth." },
		{ question: "How wide should an HTML email be?", answer: "600 pixels is the usual width for the desktop. Let it shrink on phones with max-width:100%." },
		{ question: "Why are my styles missing in Gmail?", answer: "One unsupported rule can make Gmail drop an entire style block. Check for media queries with < or >, and for more than 16,384 characters." },
		{ question: "Where do I get the HTML of an email I received?", answer: "In Gmail use Show original and look for the part that begins with <html. It may be encoded, in which case the text is not readable directly." },
		{ question: "Does the preview send the email?", answer: "No. It only draws the code. You send it with your own mail program or newsletter service." },
	],
	seoDescription: "Preview HTML email at phone and desktop width, on dark and without pictures, and see which code Gmail removes. It cannot imitate Outlook, so test there too.",
};
