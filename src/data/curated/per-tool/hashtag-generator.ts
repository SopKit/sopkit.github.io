import type { ManualToolContent } from "../../tool-manual-content";

// Limits: Instagram 5 since December 2025 and TikTok 5 (news coverage, no platform page read);
// YouTube support.google.com/youtube/answer/6390658. Example run in the tool on 2026-12-29.
export const content: ManualToolContent = {
	whatItIs: `Paste a caption, script or article and get hashtags made from its own words, or switch tabs and build them from a topic, an audience and a place. The page then copies as many as the platform you choose will count. It has no live data, so it cannot tell you what is trending or how many posts a tag has.

## Turning a caption into hashtags

The From my text tab reads your words in this order: phrases you repeat, then names, then other single words. Filler such as "really", "today" or "three weeks" is ignored, and links and @handles are skipped. A hashtag already in the text is kept.

Take this caption: "Opening day at our new pottery studio in Jaipur! Wheel throwing classes start Saturday. Wheel throwing is messy, so bring an apron. #ClayClub". The first five were ClayClub, WheelThrowing (used twice), Jaipur, PotteryStudio and ThrowingClasses. Opening, Messy and Apron came after them, unselected.

Four of those five are good. ThrowingClasses is an accident of word order, so you would turn it off and add PotteryClasses by hand. That is the way to use the tool: it finds candidates in a second, and you know which ones people would look for.

## Starting from a topic

If the post is a photo with no words yet, fill in What the post is about, and optionally who it is for and a place. Puppy training, first-time owners and Pune give PunePuppyTraining, PuppyTraining and PuppyTrainingForFirstTimeOwners, among others. Combinations with a place are the useful ones for a local business, because fewer posts compete there and the people who see them can visit.

## How many to use

- Instagram: 5 per post or reel, a limit reported since December 2025.
- TikTok: 5 in a caption on most accounts.
- YouTube: up to 3 appear by the title, and more than 60 makes YouTube ignore them all.
- LinkedIn: no practical limit; three at the end stay readable.
- X: each one eats into the post, so the tool picks two.

With only five places, thirty copied tags no longer make sense. Use one for the exact subject, one or two for the community that follows it, one for the place, and one of your own if people use it.

## Check a tag before you post

Tap it in the app. You may find that a harmless word belongs to a different subject, another language or a banned topic. A tag with a few thousand recent posts on your subject is worth more than one with fifty million posts on everything.

Capitals make no difference to search, but they help: a screen reader says "loose leash walking" for LooseLeashWalking and stumbles over the lower-case version. Hindi, accented and other non-Latin words work as they are typed.`,
	features: [
		"Finds repeated phrases, names and topic words in text up to article length",
		"Second mode combines a topic with an audience, place, brand and kind of post",
		"Starts with a number of tags that suits the platform and says when you go over",
		"Capitals for each word, or all lower case",
		"Copies on one line or as a list",
		"No made-up popularity, reach or trend figures",
	],
	howToUse: {
		name: "How to get hashtags from your own text",
		steps: [
			{ name: "Paste the text", text: "Put it in Caption, script or article, or open From a topic if you have nothing written." },
			{ name: "Choose the Platform", text: "This sets how many tags are picked and what the limit is." },
			{ name: "Pick the ones that fit", text: "Press a tag to turn it on or off, and use Add your own for anything missing." },
			{ name: "Copy", text: "Copy on one line for a caption, or Copy as a list for a planning sheet." },
		],
	},
	faqs: [
		{ question: "Are these hashtags trending?", answer: "The page does not know. Trend lists need live data from each platform, so check inside the app before you post." },
		{ question: "Do hashtags still help on Instagram?", answer: "They tell Instagram and searchers what a post is about, but the words in the caption do that too. Five accurate ones are enough, and since December 2025 they are all you can use." },
		{ question: "Should hashtags go in the caption or the first comment?", answer: "Both are allowed. The caption is simpler, because there is nothing to add after the post goes up." },
		{ question: "Can a hashtag have spaces, hyphens or numbers?", answer: "Spaces and hyphens end the tag, so the tool joins the words. Digits are fine, but a tag made only of digits does not become a link." },
		{ question: "Is my text uploaded?", answer: "No. The words are counted in your browser." },
	],
	seoDescription: "Paste a caption or script and get hashtags from its own words, or build them from a topic and place. Follows each platform's limit; no trend data.",
};
