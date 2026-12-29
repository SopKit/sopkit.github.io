import type { ManualToolContent } from "../../tool-manual-content";

// Limits: help.instagram.com/728994388226960 (150), help.x.com/en/managing-your-account/how-to-customize-your-profile (160),
// app.bsky.actor.profile in the Bluesky lexicon (256). TikTok's 80 is widely reported, no TikTok page states it.
export const content: ManualToolContent = {
	whatItIs: `Give the page up to six facts about yourself and it lays them out as bios for Instagram, TikTok, X or Bluesky, each cut to the length that service allows. It rearranges your facts. It does not make up a personality, a job or an achievement for you, and no AI is involved.

## Eight layouts from the same facts

Say a tutor enters: maths tutor, for class 10 students in Pune, 11 years and 400 students, will explain cricket averages for free, Kothrud, message for a trial hour. With Instagram selected, the version with emoji comes out like this, at 146 of 150 characters:

- ✨ Maths tutor for class 10 students in Pune
- 🎓 11 years, 400 students
- 🏏 Will explain cricket averages for free
- 📍 Kothrud
- 👇 Message for a trial hour

The other layouts put one fact on each line, write two or three sentences, separate short facts with bars, start with the result, use arrows, use small letters with dots, or keep only the job, the place and the personal line.

Emoji are chosen by looking for a known word in each line, which is why the cricket line got a bat. A line without such a word gets a neutral sign. Swap any that miss.

## When it does not fit

TikTok bios are commonly reported to hold 80 characters. The tutor's facts need about 140, so the page drops them one at a time, least useful first: the personal line, the place, the proof, then the audience. What remained was "Maths tutor for class 10 students in Pune" and "Message for a trial hour", 66 characters, with a note under it naming what was left out.

If you would rather lose something else, empty that box and the rest gets its room.

## What makes the difference

The first line does most of the work, because people decide on it whether to read on. "Maths tutor for class 10 students in Pune" can be answered with yes or no. "Passionate educator" cannot. In the proof box, a number is better than an adjective: a year, a count, a client people know. One odd personal detail is easier to remember than three normal ones.

## Special letters

Letters of the first line can turn it bold, italic, cursive or into small capitals. These are look-alike signs from the Unicode list, not a font. Screen readers skip them or spell out each sign, and a search for "maths tutor" will not match them. Use them for a word that carries no information, and leave your job, town and name in normal letters.`,
	features: [
		"Eight layouts, each filled only with your own facts",
		"Fits the text to 80, 150, 160 or 256 characters and says what it dropped",
		"Emoji picked from words in your lines",
		"Small letters and dots for a softer look",
		"Bold, italic, cursive or small capitals for the first line, with a warning about readers",
		"Line breaks are copied along with the text",
	],
	howToUse: {
		name: "How to write a bio from your own facts",
		steps: [
			{ name: "Pick the service", text: "Instagram, TikTok, X or Bluesky. This sets the length." },
			{ name: "Fill in About you", text: "Press Clear the form first. Only What you do or are is needed; every other box is optional." },
			{ name: "Compare the layouts", text: "The line under each one shows its length and anything left out to fit." },
			{ name: "Copy and paste", text: "Paste it into the profile and look at it on a phone before you save." },
		],
	},
	faqs: [
		{ question: "How long can an Instagram bio be?", answer: "150 characters, line breaks and emoji included. Instagram states this in its help pages." },
		{ question: "Is this an AI bio generator?", answer: "No. The layouts are fixed and the words are yours, so two people with different facts get different bios and nothing is invented." },
		{ question: "Will the line breaks survive in Instagram?", answer: "They normally do when you paste into the profile editor. If an empty line disappears, run the bio through the line break generator, which puts an invisible sign on it." },
		{ question: "What should I put in a bio when I have no job title?", answer: "Say what you post or what you are learning: second-year law student, weekend baker, translator of old postcards. A plain statement is enough." },
		{ question: "Can I use it for LinkedIn?", answer: "The LinkedIn headline generator fits better, because a headline is one line that recruiters search." },
		{ question: "Why does my styled first line look like boxes?", answer: "The device has no font for those signs. Bold is supported most widely; normal letters always work." },
	],
	seoDescription: "Turn six facts about you into eight bios for Instagram, TikTok, X or Bluesky, cut to each character limit. Your words only, nothing invented.",
};
