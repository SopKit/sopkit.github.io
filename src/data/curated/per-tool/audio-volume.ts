import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make a recording louder or quieter by a number of decibels. Enter +6 for about twice the signal, −6 for half, press Change volume and download the file.

## What a decibel does

- +1 dB: just noticeable when you compare directly
- +3 dB: clearly a bit louder
- +6 dB: the wave is twice as tall
- +10 dB: most people call this twice as loud
- −20 dB: a tenth of the wave, good for music under a voice

These are changes, not levels, so +6 dB does the same to every file, whether it was loud or quiet before.

## Why a file can refuse to get louder

Digital sound has a ceiling, called 0 dBFS. A wave that would go past it is cut flat, and you hear a rasp. Many files are already close to the ceiling, above all songs from the last thirty years.

If it gets too loud decides what happens then. Turn down until it is clean uses as much of your number as fits and tells you how much that was. Allow distortion does exactly what you typed.

Here is the same tone with both settings. Its loudest point was at −6.02 dBFS and we asked for +12 dB. The clean setting raised it by 6.0 dB, up to the ceiling, and said so. With distortion allowed it was raised by the full 12 dB, and the page reported that 66.5% of the sound was cut off.

## If the peaks are in the way

One slammed door can hold back a whole lecture: the door is at the ceiling, so nothing else can rise. Three things help:

- Trim the bang out, then raise the volume
- Allow distortion for a few decibels. A single clipped bang does not disturb anyone
- Use a compressor in an audio editor, which turns down only the loud moments

## Volume or normalize?

Pick this page when you know the change you want, such as music 12 dB lower. Pick Normalize Audio when you know the result you want, such as an episode at −16 LUFS, and would rather have the change worked out for you.

Turning down does not distort anything. Only a very large cut that is boosted back later, by 40 dB or more, would bring up the noise of a 16-bit file.`,
	features: [
		"Changes from −60 to +40 dB in steps of 0.1",
		"Shows the loudest point before and after",
		"Stops at the ceiling unless you allow distortion",
		"Says what share of the sound is cut off when it clips",
		"Same change on all channels, so left and right stay balanced",
		"Accepts videos and returns their sound",
	],
	howToUse: {
		name: "How to change the volume of an audio file",
		steps: [
			{ name: "Add the file", text: "Drop a recording, a song or a video on the page." },
			{ name: "Enter the change", text: "Type the decibels under Change. A minus sign makes it quieter." },
			{ name: "Pick the safety setting", text: "Leave Turn down until it is clean, unless you want loudness at any price." },
			{ name: "Apply and compare", text: "Press Change volume, listen, and read the two peak values under the player." },
		],
	},
	faqs: [
		{ question: "How many dB is twice as loud?", answer: "About 10 dB for the ear. Doubling the signal itself is 6 dB." },
		{ question: "My voice recording is too quiet. What should I enter?", answer: "Try 12. If the page says that less was possible, a few loud moments are limiting it, and trimming them helps more than a bigger number." },
		{ question: "Does it work like a volume booster for MP3?", answer: "Yes. Choose MP3 under Save as to get an MP3 back; it is encoded again at 192 kbps." },
		{ question: "Can I raise only one part?", answer: "Not here. Trim that part out, change its volume and join the pieces." },
		{ question: "Can I make the left side louder than the right?", answer: "No, both change together. Swapping or splitting channels needs a channel tool." },
	],
	seoDescription: "Raise or lower the volume of an audio file by an exact number of decibels. See the peak before and after, and stop before the sound distorts.",
};
