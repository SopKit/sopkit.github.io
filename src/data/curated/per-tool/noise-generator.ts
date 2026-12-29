import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Play white, pink or brown noise for as long as you like, with no advert or gap in the middle of the night. Choose a colour, press Play and set the volume. The sound is made on your device, so it does not use data while it plays.

## White, pink or brown

The three colours differ in how the power is spread over low and high tones.

- White noise has the same power at every frequency. To the ear it is a bright hiss, because the highest octave alone holds half of all the frequencies.
- Pink noise loses 3 dB with each octave, so every octave carries the same power. It sounds even and is close to steady rain.
- Brown noise loses 6 dB with each octave. The hiss is almost gone and a low rumble remains. It is named after Robert Brown and Brownian motion, not after the colour.

We saved one minute of each from this page and measured where the power sits. In white noise 55% of it lies above 10,000 Hz and only 1% below 250 Hz. In pink, 36% lies below 250 Hz. In brown it is 86%, which is why it sounds like distant thunder and not like hiss. All three had the same average level, so you can compare them without touching the volume.

For covering voices, pink is a good first choice, since speech sits in the middle of the range. White hides high sounds better, such as a whistling fan. Brown suits low traffic noise, but only on speakers or headphones that can play bass. On a phone speaker it is nearly silent.

## Volume, above all overnight

The World Health Organization gives 80 dB for 40 hours a week as a safe limit for adults. Eight hours a night adds up to 56 hours, so noise that runs until morning should be much quieter than that. A useful mark is normal conversation: WHO lists it at 60 dB, with no time limit. Put the speaker across the room and not next to your head, and use only as much volume as it takes to cover the sound that wakes you. Be more careful still with a child's room.

Whether noise helps you fall asleep or concentrate differs from person to person. This page makes no promise about it. Try it for a few nights with the timer and see.

## The timer

Stop after offers 15 minutes to 2 hours. The last ten seconds fade out, so the silence does not wake you. Changing the setting while the noise plays starts the count again from that moment.

## Use it without the page

A phone may stop a web page when the screen locks. Save WAV gives you a file of 30 seconds to 10 minutes at the volume you have set, which any music app can repeat. The file has a fraction of a second of fade at each end, so a very careful listener can hear where it starts again. A longer file makes that rarer: 10 minutes is about 53 MB.

## Other uses

Pink noise at a low level is handy for comparing two speakers, because it plays all tones at once. Walk around the room and listen for changes in the hiss. For a proper measurement you need a microphone and an analyser. Do not feed loud noise into small speakers for hours.`,
	features: [
		"White, pink and brown noise that plays without a gap",
		"All three set to the same average level, so switching does not jump in volume",
		"Timer from 15 minutes to 2 hours with a ten second fade",
		"Two independent channels, so it sounds wide on headphones",
		"WAV files from 30 seconds to 10 minutes for offline use",
		"Works without a connection once the page is open",
	],
	howToUse: {
		name: "How to play white, pink or brown noise",
		steps: [
			{ name: "Turn it down first", text: "The Volume slider starts at 30%. Leave the system volume low as well before you press play." },
			{ name: "Choose the noise", text: "Select White, Pink or Brown. You can switch while it plays." },
			{ name: "Set the timer", text: "Pick a time under Stop after, or leave it on Keep playing." },
			{ name: "Play", text: "Press the play button. The line below it shows how long is left." },
		],
	},
	faqs: [
		{ question: "Which noise is best for sleep?", answer: "There is no colour that works best for everyone. Many people find white too sharp and prefer pink or brown, so start there and keep the volume low." },
		{ question: "Is brown noise the same as red noise?", answer: "Yes, both names mean noise that falls by 6 dB per octave." },
		{ question: "Why can I hardly hear brown noise on my phone?", answer: "Almost all of its power is in low tones that a phone speaker cannot play. Use headphones or a larger speaker instead of turning the volume to the maximum." },
		{ question: "Can I leave it on all night?", answer: "You can, at a low volume. Set a timer if you only need it to fall asleep, and keep the speaker away from your head." },
		{ question: "Does the sound repeat?", answer: "The page plays 30 seconds of fresh noise in a loop. The end is blended into the start, so there is no click." },
		{ question: "Can I use this in a video?", answer: "Yes. Save the WAV and use it as you like. It is random noise made on your device, not a recording by somebody else." },
	],
	seoDescription: "Play white, pink or brown noise without a gap, set a sleep timer, or save a WAV. Keep it quiet: the safe limit is 80 dB for 40 hours a week.",
};
