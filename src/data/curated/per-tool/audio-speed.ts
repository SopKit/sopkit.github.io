import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Play a recording faster or slower the way a tape or a record player does: the pitch moves with the speed. At 1.25x a song is a fifth shorter and almost four semitones higher; at 0.5x it is twice as long and an octave lower.

## Is this the page you need?

If a voice should stay a normal voice, use Audio Tempo. It changes the length and leaves the pitch alone, which is what you want for a lecture at 1.5x.

This page is for the cases where pitch and speed belong together:

- Sped-up or nightcore versions of songs, often 1.2x to 1.35x
- Slowed versions, often 0.8x to 0.9x
- A record digitised at the wrong speed
- Deep monster voices and high cartoon voices
- Sound effects, where a slowed door slam turns into thunder

## How far the pitch moves

The shift in semitones is 12 × log2(speed). The result shows it for your setting. Some common values:

- 0.5x: 12 down, one octave
- 0.8x: 3.86 down
- 1.06x: 1.01 up, close to one key
- 1.25x: 3.86 up
- 1.5x: 7.02 up
- 2x: 12 up

A four-second file with a 440 Hz tone, played at 1.5x, came out 2.67 seconds long with a tone of 660 Hz.

## Fixing a record or a tape

A 45 rpm single that was recorded at 33⅓ rpm is too slow by 45 ÷ 33⅓, so enter 1.35. For the reverse mistake enter 0.74. A tape copied at half speed needs 2.

If you only know the wrong and the right note, count the semitones between them. For one semitone up enter 1.06, for one down 0.94.

## Clean when speeding up

Speeding up pushes high sounds beyond what the file can store. Simple converters fold them back as false whistling tones. This one filters them out first. We tried a 15,000 Hz tone at 2x, which should become 30,000 Hz and vanish: the result was silent, with no false tone.

Slowing down cannot create treble that is not there, so half-speed music sounds dull. That is normal.`,
	features: [
		"Any speed from 0.25x to 4x",
		"Shows the new length and the pitch shift in semitones",
		"Filters out what would turn into false tones",
		"Keeps the sample rate and the stereo image",
		"Takes music, voice files and the sound of videos",
		"Saves 16-bit WAV or 192 kbps MP3",
	],
	howToUse: {
		name: "How to speed up or slow down audio with its pitch",
		steps: [
			{ name: "Choose the sound", text: "Add one file. The original stays as it is." },
			{ name: "Set the factor", text: "Enter the Speed multiplier. Above 1 is faster and higher, below 1 slower and deeper." },
			{ name: "Run it", text: "Press Change speed. A song takes a second or two." },
			{ name: "Check the pitch line", text: "The text under the player tells you how many semitones it moved. Download when it fits." },
		],
	},
	faqs: [
		{ question: "Why does the voice sound like a chipmunk?", answer: "Because pitch rises with speed here. Audio Tempo makes it faster without that effect." },
		{ question: "Which speed gives a nightcore version?", answer: "Most use 1.2x to 1.35x, which is about 3 to 5 semitones up. Start with 1.25." },
		{ question: "What speed makes a song exactly one semitone higher?", answer: "1.0595. The field takes two decimals, so 1.06 is the nearest, one hundredth of a semitone off." },
		{ question: "Can I undo it later?", answer: "Nearly. Apply 1 divided by the first speed, so 0.8 undoes 1.25. Treble that was filtered out when speeding up does not come back." },
		{ question: "Does the BPM change as well?", answer: "Yes, by the same factor. A 100 BPM track at 1.25x runs at 125 BPM." },
	],
	seoDescription: "Speed up or slow down audio like a tape, with the pitch following. See the new length and the shift in semitones for nightcore, slowed or fixed records.",
};
