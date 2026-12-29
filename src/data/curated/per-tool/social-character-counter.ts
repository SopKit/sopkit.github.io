import type { ManualToolContent } from "../../tool-manual-content";

// Every limit has its source in src/lib/social/limits.ts. Hashtag limit of 5: press reports of Instagram's announcement in December 2025.
export const content: ManualToolContent = {
	whatItIs: `Write or paste a post and see how much room is left on X, Instagram, Threads, TikTok, YouTube, LinkedIn, Bluesky, Mastodon and Pinterest, all at the same time. Each line measures the text by that service's own rules, because one post does not have the same length everywhere.

## Why the numbers differ

Take a post from a café: "We are open again! 🎉 New hours, same coffee. The full menu is here: https://example.com/spring-menu-2027 #coffee #lisbon". A reader sees 120 characters. X counts 108, Mastodon 107, TikTok 121 and Threads 123.

- X and Mastodon count every link as 23, however long it is. X also counts an emoji as 2.
- Threads counts an emoji by its size in bytes. The party popper is 4.
- TikTok's documentation counts in the units computers store text in, where most emoji take 2.
- Bluesky counts what you see. A family emoji built from four people is 1.

Script matters as well. On X a Chinese, Japanese or Korean character is 2, so a post in those languages holds 140. Hindi, Arabic, Greek and Russian letters are 1 each.

## The limits in the list

- X: 280 for a post, 160 for a bio. Premium accounts can write up to 25,000.
- Instagram: 2,200 for a caption, 150 for a bio.
- Threads 500, Bluesky 300, Mastodon 500 unless your server sets another number.
- TikTok: 2,200 for a video caption, 4,000 for the description of a photo post.
- YouTube: 100 for a title, 5,000 for a description.
- LinkedIn 3,000 for a post. Pinterest 100 for a title, 800 for a description.

We took these from the help pages and developer documentation of each service on 30 December 2026. Services change them without much notice, so if an app disagrees with this page, the app is right.

## Hashtags and mentions

Instagram said in December 2025 that a post or reel takes five hashtags. Its developer pages still name the older 30. This page warns from the sixth on, and from the twenty-first mention. Threads refuses a post with more than five different links.

## Reaching the limit is not the goal

Feeds fold long posts behind a "more" link. The first line decides whether anybody opens the rest, so put the news there and leave thanks, credits and hashtags for the end. When you post the same text in several places, write for the shortest one first and add detail for the others. If it is far too long for X, a thread reads better than a post with half its words cut.`,
	features: [
		"Fourteen limits for nine services, updated while you type",
		"Links as 23 and emoji as 2 on X",
		"Emoji by their bytes on Threads, by what you see on Bluesky",
		"Counts words, hashtags, mentions and links",
		"Warns about too many hashtags on Instagram and links on Threads",
		"Shows one service alone when you choose it",
	],
	howToUse: {
		name: "How to check a post against each limit",
		steps: [
			{ name: "Paste the text", text: "Put it in Your post, caption or bio. The counts change as you type." },
			{ name: "Look at Space left", text: "Red lines are over, with the number of characters to remove." },
			{ name: "Pick a service", text: "Use Show to hide the services you do not post on." },
			{ name: "Copy text", text: "Copy the shortened version when every line you need has room." },
		],
	},
	faqs: [
		{ question: "Does a link count as 23 characters on X?", answer: "Yes. X replaces every address with its own short link, so a long address costs no more than a short one." },
		{ question: "How many characters does an emoji use?", answer: "Two on X, one on Bluesky, and four or more on Threads. A family or a flag can take many more on Threads and TikTok." },
		{ question: "How many hashtags can an Instagram post have?", answer: "Five, according to what Instagram announced in December 2025. They also use up part of the 2,200 characters." },
		{ question: "Do spaces and line breaks count?", answer: "Yes, on all of these services. The gap between two paragraphs is two characters." },
		{ question: "Is this a counter for SMS?", answer: "No. A text message is sent in parts of 160 characters, or 70 when it holds an emoji or a letter outside the basic set, which needs its own sum. The general character counter on this site does it." },
		{ question: "Why does my text fit here and not in the app?", answer: "Look for a mention or a link preview that the app adds, or for a limit that changed after our check. Trust the app." },
	],
	seoDescription: "Count one post for X, Instagram, Threads, TikTok, YouTube, LinkedIn and Bluesky, each by its own rules for links and emoji.",
};
