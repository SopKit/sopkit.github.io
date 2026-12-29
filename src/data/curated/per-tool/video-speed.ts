import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Speed a video up or slow it down between 0.25x and 4x. The sound follows, and voices keep their natural pitch. Enter the factor, press Change speed and save the result.

## How long will it be?

Divide the length by the factor. Ten minutes at 2x are five minutes, and at 1.25x eight. To hit a given length, divide the other way round: a 75-second clip that has to fit into 60 seconds needs 75 ÷ 60 = 1.25.

We checked this with a six-second clip whose sound steps from 400 to 1,400 Hz:

- 2x: 3.00 seconds
- 4x: 1.50 seconds
- 0.5x: 12.00 seconds, and the first tone was still 400 Hz

So the pitch does not move, in contrast to a tape. If you want the chipmunk effect, extract the sound, change it with Change Audio Speed and put it back.

## Which factor for what

- 1.1x to 1.25x: makes a tutorial or a talk tighter, and hardly anyone notices
- 1.5x: fine for lectures, tiring for quick speakers
- 2x: screen recordings with waiting times
- 4x: building, cooking and drawing, better with music instead of the original sound
- 0.5x: sports and dance steps

## Slow motion has a limit

Slowing down does not invent pictures. A normal video has 30 per second; at 0.5x only 15 different ones are left, and each is shown twice. That looks a little choppy, and at 0.25x clearly so. For smooth slow motion film with 60, 120 or 240 frames per second. Such footage slowed to a quarter still has enough of them.

In the other direction, frames are dropped. That is not visible, but fast movements get sharper jumps between pictures.

## Waiting time

The work runs at the new speed, so a quick version is also quick to make: one minute at 4x takes 15 seconds. One minute at 0.25x takes four minutes. Slow down short parts only, and trim them first.

Speech at 0.5x sounds stretched and slightly metallic, because the browser repeats tiny pieces of it. Turn off Include audio for slow motion and add music later.`,
	features: [
		"Factor from 0.25 to 4 in steps of 0.01",
		"Voices and music keep their pitch",
		"Faster versions are finished in less than playing time",
		"Frame rate from 1 to 60 for the new file",
		"Can drop the sound for time-lapse or slow motion",
	],
	howToUse: {
		name: "How to change the speed of a video",
		steps: [
			{ name: "Open the clip", text: "Add the video under Video." },
			{ name: "Set the factor", text: "Type it under Speed multiplier: 2 for double speed, 0.5 for half." },
			{ name: "Decide on the sound", text: "Leave Include audio on for speech. Switch it off for extreme speeds." },
			{ name: "Start", text: "Press Change speed and leave the tab in front until the file appears." },
		],
	},
	faqs: [
		{ question: "Can I speed up only one part?", answer: "Trim that part out, change its speed and join the pieces again with Video Joiner." },
		{ question: "How do I go beyond 4x?", answer: "Run the result a second time. 4x and then 2.5x is 10x." },
		{ question: "Does a sped-up video have a smaller file?", answer: "Yes, roughly in line with the shorter length, because the bit rate stays about the same." },
		{ question: "Why is my slow motion jerky?", answer: "The original has too few frames per second. Check the value with the video metadata page: 30 is normal, 120 or more is made for slow motion." },
		{ question: "Will subtitles still fit?", answer: "No, their times have to change too. Subtitle files can be stretched by the same factor with a subtitle retiming tool." },
	],
	seoDescription: "Make a video faster or slower from 0.25x to 4x while voices keep their pitch. Work out the factor for a given length and save the new clip.",
};
