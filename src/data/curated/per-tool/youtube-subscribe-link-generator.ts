import type { ManualToolContent } from "../../tool-manual-content";

// Handles: support.google.com/youtube/answer/11585688. Google does not document sub_confirmation.
// Address forms checked with curl on 30 December 2026: /channel/UC…, /@handle and /user/name answer 200, a bare /UC… answers 404.
export const content: ManualToolContent = {
	whatItIs: `Type your YouTube handle and copy a link that opens your channel with a question to subscribe. The link is your channel address with ?sub_confirmation=1 at the end, and the page writes it as a plain link, as HTML and as Markdown.

For the handle @YouTube the result is https://www.youtube.com/@YouTube?sub_confirmation=1.

## What the visitor sees

A person who is signed in on a computer and has not subscribed yet gets a small window with your channel name and a Subscribe button. Nothing happens until they press it. Everybody else lands on the normal channel page: people who already subscribe, people who are signed out, and most people on a phone, where the YouTube app opens the channel and ignores the ending.

So the link never does worse than your channel address, and does better for part of the visitors. Google has never documented this ending. It has worked for many years and could stop without notice, in which case the link still opens your channel.

## What you can type

- A handle, with or without the @. YouTube shows it under the channel name.
- A channel ID, the 24 characters that start with UC. The tool puts /channel/ in front, without which the address leads to an error page.
- Any address of the channel, also an old one with /c/ or /user/, or a tab such as /videos. The tab is removed.

A link to a single video does not work, because the video address does not say which channel it belongs to. Open the channel first and copy that address.

A handle can be changed, and links with the old one may stop working after that. For something you print, a book, a sign or a sticker, use the channel ID, because it stays the same.

## Where it works best

The moment matters more than the wording. Somebody who has just finished your article or your newsletter knows what they would subscribe to. A subscribe link at the top of a page they have not read does not say why. Put the reason in the text of the link: "New repair every Sunday" tells more than "Subscribe".

Good places are the end of a blog post, an email footer, the description under your videos, and the bio of another service. Inside a video, YouTube's own end screen button does the job better, since it works on phones and televisions.

## Do not trade for it

Asking people to subscribe is allowed. "Subscribe to me and I subscribe to you" is not: YouTube names it in its rules on fake engagement, next to bought subscribers.`,
	features: [
		"Accepts handles, channel IDs and old channel addresses",
		"Repairs channel IDs that would lead to an error page",
		"Link, HTML and Markdown with your own wording",
		"Tells you when an address is a video and not a channel",
		"A test link that opens in a new tab",
	],
	howToUse: {
		name: "How to make a YouTube subscribe link",
		steps: [
			{ name: "Enter your handle", text: "Type it with the @, or paste the address of your channel." },
			{ name: "Write the text of the link", text: "It is used in the HTML and the Markdown version." },
			{ name: "Try it in a new tab", text: "Use a browser where you are signed in with an account that is not subscribed. Your own channel shows no question." },
			{ name: "Copy", text: "Take the plain link for a bio, HTML for a website and Markdown for a README." },
		],
	},
	faqs: [
		{ question: "Does the link subscribe people automatically?", answer: "No. It only opens the question. The visitor has to press Subscribe." },
		{ question: "Why do I see no window when I test it?", answer: "You are signed out, on a phone, already subscribed, or it is your own channel. All of these open the normal channel page." },
		{ question: "Where do I find my channel ID?", answer: "In YouTube under Settings, Advanced settings. It starts with UC and has 24 characters." },
		{ question: "Can I shorten the link or make a QR code?", answer: "Yes. The ending has to stay in the address behind it. People scan with a phone, though, where the question rarely appears." },
		{ question: "Does it work with /c/ addresses?", answer: "Yes, as long as YouTube still forwards them. The handle is the better choice, since new channels get no /c/ address." },
	],
	seoDescription: "Make a YouTube link that asks visitors to subscribe, from your handle or channel ID. Copy it as a link, HTML or Markdown.",
};
