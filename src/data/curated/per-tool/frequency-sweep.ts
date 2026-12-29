import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make a test tone that glides from one frequency to another, listen to it on the page, and save it as a WAV file. Under the player is a table that says which frequency sounds at which moment, so when something rattles at 0:06 you can look up the pitch.

Turn the volume down before the first run. Your ears notice middle tones best, so a level that seems faint at 60 Hz can be painful at 3,000 Hz a few seconds later. The page starts at 20% for that reason.

## Reading the default sweep

The page opens with 20 Hz to 20,000 Hz in 20 seconds on the logarithmic setting. That covers the range usually given for young, healthy ears. The table for it begins like this:

- 0:00 is 20 Hz, a flutter that few speakers can play
- 0:04 is 80 Hz, a deep hum
- 0:10 is 632 Hz, a little more than an octave above middle C
- 0:16 is 5,024 Hz, a sharp whistle
- 0:20 is 20,000 Hz, which most adults cannot hear

It is normal for the sound to end a second or more before the file does. The highest frequency people hear drops with age, and many small speakers give up in the same region, so silence at the top does not say which of the two is the reason.

## Logarithmic or linear

A logarithmic sweep spends the same time on every octave, here about two seconds each. That is how we hear pitch, and it is the right choice for speakers, rooms and ears.

A linear sweep adds the same number of hertz each second. From 20 to 20,000 Hz it reaches 10,010 Hz half-way, so all the bass and most of the voice range are over in the first few seconds. Use it when you test electronics, or look at the recording in a program that shows frequency on an even scale.

## Finding a rattle or a dead spot

Start with 20 to 300 Hz over 30 seconds and walk around. Door panels, picture frames and loose speaker grilles usually answer somewhere in there. Note the time, read the frequency from the table, then make a second sweep that covers only 20 Hz either side of it, to be sure which part moves.

In a room, a slow sweep from 30 to 200 Hz gets louder and softer as you listen. Much of that comes from the walls and not from the speaker. Move your chair half a metre and the loud notes change.

What you hear is not a measurement. It tells you where to look, but a graph of how flat a speaker is needs a measuring microphone and software.

## Protect your speakers

- Do not play below 40 Hz at high volume through laptop or phone speakers. They cannot make the sound, and the cone moves far anyway.
- Keep steady high tones quiet. The small high-frequency unit in a speaker is built for the short peaks of music, not for a constant tone.
- Take earphones out of your ears while you set the level.

## The file

The result is a mono WAV with 48,000 samples a second and 16 bits, about 1.8 MB for 20 seconds. The wave runs on smoothly from start to end, with a fade of 5 milliseconds at each end against clicks. You can also sweep downwards by making the start higher than the end.`,
	features: [
		"Any start and end from 1 to 20,000 Hz, up or down",
		"Logarithmic for even octaves, linear for even hertz",
		"A time and frequency table for each sweep",
		"0.5 to 120 seconds long",
		"Player on the page and a 48 kHz WAV to save",
		"Opens at 20% volume with a warning next to it",
	],
	howToUse: {
		name: "How to make a frequency sweep",
		steps: [
			{ name: "Lower the volume", text: "Turn down the system volume, and leave Volume (%) at 20 for the first run." },
			{ name: "Set the range", text: "Fill in Start frequency (Hz) and End frequency (Hz). Keep Logarithmic unless you need even steps in hertz." },
			{ name: "Set the length", text: "Use 20 to 30 seconds under Duration (seconds) to listen, or longer for hunting down a rattle." },
			{ name: "Make and play", text: "Press Make the sweep, then use the player. Compare the time shown there with the table." },
		],
	},
	faqs: [
		{ question: "Why can I hear nothing at the beginning?", answer: "The first seconds are below what laptop and phone speakers can play. On good headphones you should hear something from about 30 Hz." },
		{ question: "Can this test my hearing?", answer: "No. It gives a rough idea of the highest tone you hear on this device, but a hearing test needs calibrated equipment and a quiet room. See an audiologist if you are worried." },
		{ question: "Can a sweep push water out of a phone?", answer: "This page is not made for that and we have not tested it. Follow the drying advice of the maker of the phone." },
		{ question: "Which sweep should I use for a subwoofer?", answer: "Try 20 to 200 Hz over 30 seconds at a low level. Listen for the point where it gets much quieter, and for buzzing or chuffing noises." },
		{ question: "Is a sweep the same as white noise?", answer: "No. A sweep plays one frequency at a time, so you can name the one that causes trouble. Noise plays all of them together." },
	],
	seoDescription: "Make a sine sweep between any two tones from 1 to 20,000 Hz, with a table of the pitch at each second. Play it or save a WAV. Start at a low volume.",
};
