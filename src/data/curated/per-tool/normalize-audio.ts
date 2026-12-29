import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Bring a recording to a set loudness, such as −14 LUFS for Spotify or −16 LUFS for a podcast. The page measures the whole file, works out one gain for all of it and applies that, so quiet and loud parts keep their distance.

## Loudness or peak?

Loudness (LUFS) follows how loud people find a sound. It uses the method of ITU-R BS.1770: the sound is weighted like the ear, measured in blocks of 0.4 seconds, and pauses are left out. Files brought to the same LUFS value sound about equally loud one after another.

Peak (dBFS) looks only at the single highest point. A file with one hand clap can have the same peak as a wall of guitars and still sound half as loud. Use it when a device or a client asks for a peak level.

## Which target?

- −14 LUFS: Spotify plays music at this level by default
- −16 LUFS: Apple asks podcasts to stay within 1 dB of this
- −23 LUFS: European broadcasting, EBU R 128

Louder is not better on these services. They turn a −8 LUFS master down again, and what it lost in punch stays lost.

## A measured example

A quiet stereo tone measured −20.8 LUFS with a peak of −20.00 dBFS. With the target −14 the page raised it by 6.8 dB. The result measured −14.0 LUFS, and FFmpeg's own loudness meter gave −14.0 for the downloaded file as well.

## When the target is out of reach

Speech with a few loud moments often has no room. A test file at −29.3 LUFS with one short click near full scale needed +15.3 dB, but the click allowed only 1.2. The page then does what fits, keeps the peak at −1 dBFS and tells you the loudness that came out. It never squeezes the peaks, because that changes the sound.

To get further, trim or lower the loud moment first. If there are many, run a compressor or limiter in an audio editor and come back for the final level.

## Several files

Run every episode or track with the same target. For an album, think twice: a ballad that is meant to be softer than the single next to it would end up equally loud.`,
	features: [
		"Integrated loudness after ITU-R BS.1770, with gating of pauses",
		"Alternative: normalize to a peak in dBFS",
		"Loudness and peak shown before and after",
		"Peaks held at −1 dBFS or lower in loudness mode",
		"One gain for the whole file, so dynamics are untouched",
		"Handles mono, stereo and 5.1 recordings",
	],
	howToUse: {
		name: "How to normalize audio to a loudness target",
		steps: [
			{ name: "Load the recording", text: "Use the finished mix, already trimmed, because the measurement covers the whole file." },
			{ name: "Choose the measure", text: "Loudness (LUFS) for anything people listen to, Peak (dBFS) for a technical limit." },
			{ name: "Set the target", text: "Enter a negative number, for example −16." },
			{ name: "Normalize", text: "Press Normalize and compare the values under the player. A note appears if the peaks were in the way." },
		],
	},
	faqs: [
		{ question: "What LUFS should a podcast have?", answer: "Apple Podcasts recommends about −16 LUFS, give or take 1 dB, with true peaks no higher than −1 dBFS." },
		{ question: "Is LUFS the same as LKFS?", answer: "Yes. Two standards bodies use different names for the same unit." },
		{ question: "Will it even out a quiet and a loud speaker?", answer: "No, both are raised by the same amount. Normalize the two tracks separately before you mix them." },
		{ question: "Does it measure true peak?", answer: "It reads the highest sample. The peak between two samples can be a few tenths of a dB higher, which is why 1 dB is left free." },
		{ question: "Why can very short sounds not be measured?", answer: "The standard needs blocks of 0.4 seconds. For a click or a drum hit, choose Peak." },
	],
	seoDescription: "Normalize a podcast, song or voice file to a LUFS target such as −14 or −16, or to a peak in dBFS. Shows loudness and peak before and after.",
};
