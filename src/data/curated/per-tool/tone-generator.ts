import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Play a steady tone at any frequency from 1 to 22,000 Hz and change it while it sounds. Type a number or drag the slider, press Play, and save a WAV if you need the tone as a file.

## Start quietly

Your ears judge deep and very high tones as soft even when the speaker works hard. So set the volume at 440 Hz to a comfortable level, and do not turn it up when a 30 Hz or 15,000 Hz tone seems faint. A long loud tone can damage tweeters as well as hearing. The page opens at 30% for this reason.

## What to try

- Lowest note of your speakers: start at 100 Hz and go down. Phones usually go silent between 200 and 400 Hz, small desk speakers near 80
- Rattles: sweep slowly from 40 to 300 Hz and listen for things that buzz in the room
- Left and right: choose Left only, then Right only. If each comes from the wrong side, the cables or the headphones are swapped
- Your upper limit: raise the tone from 8,000 Hz until it is gone. Around 20,000 Hz is typical for teenagers and it falls with age; many people of 50 hear nothing above 12,000
- Tuning: 440 Hz is the A above middle C, and the page names the nearest note for every frequency

This is a check of your equipment and a bit of fun, not a hearing test. Headphones, sound card and room all change what arrives at the ear.

## Four waveforms

A sine has one frequency and nothing else, so it is the right one for tests. Square, triangle and sawtooth contain overtones above the main frequency. They sound brighter at the same setting and let you hear a deep tone on small speakers, because you hear the overtones.

## Example: a file for a test

Enter 440, leave the sine wave and save 10 seconds. The WAV has 48,000 samples per second and holds exactly 440 Hz for 10.000 seconds. It starts and stops with a fade of 5 thousandths of a second, which avoids a click. The level is the one set by Volume, so raise that first if another program needs a stronger signal.

## Why nothing is heard at 20,000 Hz

Three things may be the cause: your hearing ends below it, the speaker does, or a Bluetooth link does. Many Bluetooth codecs drop the top few kilohertz to save data. Try a cable first.`,
	features: [
		"1 to 22,000 Hz, typed or with a slider in musical steps",
		"Sine, square, triangle and sawtooth waves",
		"Shows the nearest note and how many cents it is off",
		"Plays on both sides, only left or only right",
		"Changes frequency while playing, without clicks",
		"Optional timer, and WAV files at 48,000 Hz",
	],
	howToUse: {
		name: "How to play a test tone",
		steps: [
			{ name: "Lower the volume", text: "Turn your device down before the first tone." },
			{ name: "Set the frequency", text: "Type it under Frequency (Hz), drag the slider, or use a button such as 1 kHz or Octave up." },
			{ name: "Play", text: "Press Play and change the frequency, waveform or speaker while it sounds." },
			{ name: "Save if needed", text: "Enter the Length (seconds) and press Save WAV." },
		],
	},
	faqs: [
		{ question: "Which frequency gets water out of a speaker?", answer: "Phone tools for this use a low tone, often around 165 Hz, at full volume. It can shake drops out of the grille, but it does not dry the inside." },
		{ question: "Can I play a 432 Hz tone?", answer: "Yes, enter 432. It is an A that is 32 cents lower than the usual 440 Hz." },
		{ question: "Does the tone stop when I lock my phone?", answer: "Usually yes, because the browser is paused. Save the tone as a file and play that instead." },
		{ question: "Can I play two tones at once?", answer: "Not on this page. For telephone tones with two frequencies, there is a DTMF generator." },
		{ question: "Is a 1,000 Hz tone good for setting levels?", answer: "Yes, it is the usual line-up tone. Use a sine wave and read the level in the program that records it." },
	],
	seoDescription: "Play a pure tone from 1 Hz to 22 kHz in your browser. Change the frequency live, pick the left or right speaker and save the tone as a WAV file.",
};
