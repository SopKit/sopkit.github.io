import type { ManualToolContent } from "../../tool-manual-content";

// Character rules: docs.x.com/fundamentals/counting-characters, developers.facebook.com/documentation/threads/posts,
// app.bsky.feed.post lexicon, docs.joinmastodon.org/user/posting
export const content: ManualToolContent = {
	whatItIs: `Paste a long text and get it back as numbered posts that each fit on X, Bluesky, Threads or Mastodon. Cuts fall at the end of a sentence, so no post stops in the middle of a thought unless one sentence alone is longer than a post.

## The same text on four services

The example on the page is a tip of four short paragraphs about scanning paper with a phone. On X it makes three posts with 230, 188 and 174 characters. Bluesky allows 300, so the second post takes one more sentence and the split is 230, 295 and 68. On Threads, with 500, two posts are enough.

The number at the end, "2/3" with the space before it, is included in those lengths. Nothing you copy will be over the limit because of the numbering.

Lengths follow each service. X and Mastodon count a link as 23 characters. X counts an emoji as 2, Threads counts it by its bytes, Bluesky as 1. A splitter that only counts letters goes wrong as soon as a post has a link in it.

## Making the cuts better

An automatic split fills each post as far as it can. That is efficient and sometimes dull. In the example, the first post on X ends with "Turn off the flash and stand near a window." and the reason for it opens the second post. To move a cut, change the text on the left: shorten a sentence, or join two with a comma, and look at the result again.

The first post deserves most of your time. It is the only one shown to people who do not follow you, so it should say what the thread gives them and make sense alone. "A thread about scanning" tells nobody why to go on.

## Numbers or not

"1/5" tells readers how much is coming, which helps with instructions. For a story, many writers leave numbers out. If you plan to add posts later, use "1." because a total would be wrong the next day.

## Posting it

Copy a post, publish it or paste it in the composer, press + for the next one, and copy again. The last button you used stays marked, so you know where you were. The page cannot post for you, and it has no access to your account.

With X Premium, one long post is an alternative, and readers see it folded after the first lines. Set Own limit to any number up to 25,000 for that, or for a Mastodon server with its own rule.`,
	features: [
		"Counts the way X, Bluesky, Threads and Mastodon do",
		"Cuts between sentences first, between words only when it has to",
		"Never cuts through an emoji or a letter with an accent",
		"Four numbering styles, counted inside the limit",
		"Own limit from 20 to 25,000 characters",
		"A copy button for each post that shows where you stopped",
	],
	howToUse: {
		name: "How to split a text into a thread",
		steps: [
			{ name: "Paste Your text", text: "Keep the empty lines between paragraphs. They stay inside the posts." },
			{ name: "Choose Post it on", text: "The hint under it says how links and emoji are counted there." },
			{ name: "Choose Numbers", text: "At the end, at the start, or none." },
			{ name: "Copy each post in order", text: "Publish the first one and add the others as replies." },
		],
	},
	faqs: [
		{ question: "How long can one post on X be?", answer: "280 characters for normal accounts, where a link is 23 and an emoji 2. With Premium the limit rises to 25,000." },
		{ question: "Does the numbering use up characters?", answer: "Yes, and the tool reserves the room. With 1/5 at the end, five characters with the space, 275 remain for the text of a post on X." },
		{ question: "What if a sentence is longer than the limit?", answer: "It is cut at a space, and the next post goes on with the following word. A single word or link that is too long is cut inside." },
		{ question: "Can I force a cut at a certain place?", answer: "Not with a mark. Split that part separately, or change the sentence before it until it no longer fits." },
		{ question: "Does Copy all keep the posts apart?", answer: "Yes, with a line of three dashes between them. That is handy for a draft in a document." },
	],
	seoDescription: "Split a long text into numbered posts for X, Bluesky, Threads or Mastodon. Cuts at sentence ends and counts links and emoji correctly.",
};
