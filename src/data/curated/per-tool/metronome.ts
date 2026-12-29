import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A metronome that clicks from 30 to 300 beats per minute until you stop it. Press Start, set the tempo with the slider, the plus and minus buttons or the number box, and the clicks change with it while they play. The first beat of each bar has a higher click, and the numbered circles show where you are in the bar.

## Find the tempo of a song

Press Tap tempo along with the music, once per beat. From the second tap on, the page shows a tempo, and it averages up to the last eight taps, so keep going until the number settles. If you stop for more than about two seconds, the next tap starts a new count.

People often tap at half or double the tempo the sheet music gives. Both are musically right: 75 with eighth notes and 150 with quarter notes sound the same.

## Bars and smaller clicks

Beats per bar goes from 1 to 12. Pick 3 for a waltz and 4 for most pop and rock. For 6/8 there are two ways: 6 beats with one click each, or 2 beats with Clicks per beat set to 3 per beat, which feels closer to how 6/8 is usually played.

Clicks per beat adds quieter clicks between the beats. At 60 BPM with sixteenths you hear four clicks a second, 0.25 seconds apart. That is a good way to practise a slow piece, because long gaps between beats are where most players rush.

If the accent disturbs you, or you count an odd bar yourself, turn off Higher click on beat 1.

## Does it stay in time

Web pages are poor at keeping time on their own: a timer in a busy tab can fire many milliseconds late. This metronome books each click in advance on the clock of the sound hardware, and works out every click from the start of the run and not from the click before it. Small errors therefore cannot add up.

We checked it at 137 BPM, an awkward tempo with 0.437956 seconds between beats. After one minute, beat 138 was booked at 60.000 seconds on that clock, every gap was the same, and no click had been booked late. That clock itself ran 5 milliseconds ahead of the clock of our test computer over the minute, far less than anyone can hear.

What can still go wrong is outside the page. Bluetooth headphones play everything late by a fixed amount. The clicks stay even, but the circles on the screen may light up early, and a recording made against them will be offset. Use wired headphones when you record.

## Save a click track

Click track saves the same clicks as a WAV file of 30 seconds to 5 minutes. Drop it on the first track of your recording program, at the same tempo setting, and the clicks fall on the grid. The file starts exactly on beat 1, with no silence before it. At 100 BPM, beat 6 begins 3.000 seconds into the file.

## A way to practise with it

Find the fastest tempo at which you can play a passage three times without a mistake. Go down by 20, play it there, then come up in steps of 4 or 5. When a step fails twice, stay on the one before it for the day. Write the number down, because tomorrow you will remember it as faster than it was.`,
	features: [
		"30 to 300 BPM by slider, buttons, typing or tapping",
		"1 to 12 beats per bar with an optional higher first beat",
		"Eighths, triplets or sixteenths as quieter clicks",
		"Tempo changes while it plays, from the next click on",
		"Clicks booked on the audio clock, so they do not drift",
		"Click track as a WAV file of up to 5 minutes",
	],
	howToUse: {
		name: "How to use the metronome",
		steps: [
			{ name: "Set the tempo", text: "Move the slider, type a number under Tempo (BPM), or press Tap tempo in time with the music." },
			{ name: "Set the bar", text: "Choose Beats per bar, and add smaller notes under Clicks per beat if you need them." },
			{ name: "Start", text: "Press Start and set Volume so that you hear the click over your instrument." },
			{ name: "Save a click track", text: "Pick a Length and press Save WAV to use the same clicks in a recording program." },
		],
	},
	faqs: [
		{ question: "What BPM should I start with?", answer: "The one at which you make no mistakes, even if it feels too slow. For a new piece that is often half of the final tempo." },
		{ question: "Does the metronome keep going in another tab?", answer: "Yes. When the tab is hidden, clicks are booked further ahead, so it goes on while you read sheet music elsewhere. On a phone, the system may stop the sound when the screen locks." },
		{ question: "How do I set 6/8 time?", answer: "Choose 2 beats per bar and 3 clicks per beat to feel two groups of three, or 6 beats per bar with beats only if you want to count each eighth note." },
		{ question: "Why is there no sound?", answer: "Look for a muted tab, then check the volume of the system and the slider here. On an iPhone, also check the silent switch." },
		{ question: "Can I use it for running or exercise?", answer: "Yes. Set the BPM to your steps per minute and turn off the higher first click, so every step sounds the same." },
	],
	seoDescription: "Metronome from 30 to 300 BPM with tap tempo, accents, triplets and sixteenths. Clicks run on the audio clock and can be saved as a WAV track.",
};
