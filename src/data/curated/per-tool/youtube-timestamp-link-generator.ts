import type { ManualToolContent } from "../../tool-manual-content";

// Checked with curl on 30 December 2026: youtu.be/ID?t=5 forwards to watch?v=ID with t=5.
// start and end of the embedded player: developers.google.com/youtube/player_parameters
export const content: ManualToolContent = {
	whatItIs: `Paste a YouTube link, type a time such as 1:30, and copy a link that starts the video at that second. It works for normal videos, Shorts and recorded streams, and also when the link you paste already contains another time.

For the first video on YouTube and the time 1:02:03 the page would write https://youtu.be/jNQXAC9IVRw?t=3723, because YouTube wants the time in seconds: one hour is 3,600, two minutes are 120, and 3 remain. (That video is only 19 seconds long, so a time past its end is ignored by the player.)

## Four versions of the same moment

- The short link is for chats and posts.
- The full link does the same with the whole address, which some people trust more.
- The bare time, such as 1:02:03, is for a comment under the same video. YouTube makes it clickable there.
- The embed address goes into the code of a web page and opens only the player.

## Start and stop

A normal link cannot stop a video. Only the embedded player knows a stop time, so when you fill in Stop at, it appears in the fourth version alone. From second 5 to second 12 that is https://www.youtube-nocookie.com/embed/jNQXAC9IVRw?start=5&end=12. The viewer can still play on.

If you need a short piece to share as its own link, look at the Clip button under the video, which makes one of 5 to 60 seconds. Not every channel allows it.

## Ways to write the time

1:30, 90, 90s, 1m30s and 1h2m3s are all understood. In a time with two numbers the first one is minutes: 1:30 is a minute and a half, never an hour and a half. Write 1:30:00 for that.

## Shorts

The Shorts player has no way to start in the middle. The links made here open a Short in the normal player, where the time works, and where a viewer can also use the seek bar.

## Small things that help

Start two or three seconds before the sentence you mean. The player needs a moment, and people hear how the sentence begins. When you quote a video in an article or a message, write the time next to the link as well, "at 12:40", so it stays useful if the link is copied without its ending.

An advertisement can play first. The video then begins at your time after it.`,
	features: [
		"Reads watch, youtu.be, Shorts, live and embed addresses",
		"Takes 1:30, 1:02:03, 90 or 1h2m3s",
		"Replaces a time that is already in the link",
		"Short link, full link, comment time and embed address together",
		"Stop time for the embedded player",
		"Opens Shorts in the normal player, where the time works",
	],
	howToUse: {
		name: "How to link to a moment in a YouTube video",
		steps: [
			{ name: "Paste the YouTube link", text: "Copy it from the address bar or from Share." },
			{ name: "Fill in Start at", text: "The number of seconds appears under the box, so you can see how it was read." },
			{ name: "Add Stop at if you embed", text: "It changes only the last version in the list." },
			{ name: "Copy the version you need", text: "Open the moment in a new tab first, to check that it starts early enough." },
		],
	},
	faqs: [
		{ question: "How do I do this without a tool?", answer: "On a computer, pause at the moment, right-click the video and choose Copy video URL at current time. Under Share there is also a Start at box." },
		{ question: "Does the link work in the phone app?", answer: "Yes. The app reads the time in both the short and the full link." },
		{ question: "Why does the video start at the beginning?", answer: "The time may be later than the end of the video, or a chat program cut the ending off. Try the full link instead of the short one." },
		{ question: "Can I link to a moment in a live stream?", answer: "Once it has ended and is saved as a video, yes. While it runs the result depends on whether the channel lets viewers rewind." },
		{ question: "What is the difference between t and start?", answer: "t is for links to the YouTube page, start is for the embedded player. The page uses the right one in each version." },
	],
	seoDescription: "Make a YouTube link that starts at any second. Type 1:30 or 1h2m3s and copy a short link, a full link, a comment time or an embed address.",
};
