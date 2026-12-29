import type { ManualToolContent } from "../../tool-manual-content";

// Title limit of 100: support.google.com/youtube/answer/57407
export const content: ManualToolContent = {
	whatItIs: `Describe the video in a few boxes and the page turns your words into up to twenty titles: how-to, story, list, review and explanation. Every title comes with two to four words for the thumbnail and a line that says what the video must contain for the title to be true.

It works from fixed sentence patterns. There is no AI behind it and no data about what people click, so it cannot rank the ideas for you. What it does well is show the same video from five angles in a second.

## One video, several angles

With the subject "sourdough bread", the action "bake sourdough at home", "a Dutch oven" under Without and 30 days under Time, some of the results are:

- How to Bake Sourdough at Home Without a Dutch Oven (50 characters, thumbnail NO DUTCH OVEN)
- I Tried Sourdough Bread for 30 Days (35, AFTER 30 DAYS)
- Everything That Went Wrong With My Sourdough Bread (50, IT FAILED)
- Is Sourdough Bread Worth It? (28, YES OR NO?)

These are four different videos. If you have already filmed, only one of them is honest. If you have not, picking the title first tells you what to film: the second one needs footage from day one, the third needs a failure on camera.

## Filling the boxes so the sentences work

Write the subject as it stands in a sentence, with its article if it has one: "a used bike", not "used bike". The page drops the article where it would sound wrong, as in "5 Used Bike Mistakes and How to Fix Them". Start the action with a verb. A leading "how to" is removed for you.

A time in days, weeks or months opens the experiment and long-term review patterns. A time in minutes opens "explained in 6 minutes" instead.

## The words on the thumbnail

People see picture and title together, so repeating the title on the thumbnail wastes half of the space. The suggestions add something: a doubt, a result, a limit. Keep them to four words at most, in letters large enough to read when the picture is as wide as a thumb.

## Before you use one

- Take out what the video does not deliver. YouTube's rules treat a title that misleads about the content as a violation, and viewers leave.
- Put the word people search for near the front, because long titles are cut at the end.
- Replace one general word with a detail only you have. "Without a Dutch Oven" is stronger than "The Easy Way".`,
	features: [
		"Twenty sentence patterns in five kinds of video",
		"Short thumbnail wording with every title, different from the title itself",
		"A note on what the video must show to keep the promise",
		"Patterns appear only when the words they need are filled in",
		"Counts each title against YouTube's 100 characters",
		"Title capitals or sentence capitals",
	],
	howToUse: {
		name: "How to get title ideas for a video",
		steps: [
			{ name: "Clear the example", text: "Press Clear the form, then write the Subject and What the viewer will do." },
			{ name: "Add a detail", text: "Time, Number, Without, For whom and Compared with each open more patterns." },
			{ name: "Choose the Kind of video", text: "Leave it on Any kind while you are still deciding what to film." },
			{ name: "Copy and rewrite", text: "Copy the closest title and change one word to something only your video has." },
		],
	},
	faqs: [
		{ question: "Does it use AI?", answer: "No. The patterns are written into the page and filled with your words, so the same input always gives the same titles and nothing is sent anywhere." },
		{ question: "Which title will get the most views?", answer: "The page cannot know. YouTube Studio lets channels with the feature test titles and thumbnails against each other, and that measures real viewers." },
		{ question: "How long should a YouTube title be?", answer: "At most 100 characters. Many places on YouTube show about two lines, so put the important words first. The title length checker shows where a title is cut." },
		{ question: "Can I use these for Shorts?", answer: "Yes. The limit is the same. Short lines such as How to Repair a Bike suit them best, because the title sits on top of the video." },
		{ question: "Why do I see only a few titles?", answer: "Most patterns need more than one box. Add an action, a number or a length of time, and the line under the titles says what else would open some." },
	],
	seoDescription: "Turn your topic into up to twenty YouTube titles with matching thumbnail words. Fixed patterns, no AI, each counted against 100 characters.",
};
