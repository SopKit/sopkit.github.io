import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Pitch Shifter raises or lowers a recording by semitones and leaves its length alone. Type 2 to move a song from C to D, or −12 to drop it a whole octave.

## Semitones, keys and tuning

A semitone is the step from one piano key to the next, black keys included. Twelve of them make an octave. Each one multiplies every frequency by about 1.0595, so 3 semitones up is × 1.1892 and an octave is × 2.

- Another key: count the keys from the old one to the new one. From G to A is 2, from G down to E is −3.
- A capo on fret 2: to match a guitar played with it, use 2.
- Tuning to 432 Hz: from the usual 440 Hz enter −0.32.
- A tape or record that runs slightly sharp: try small values such as −0.2. One hundredth of a semitone is a cent.

Going up 7 and going down 5 lead to the same key, one octave apart. The smaller number nearly always sounds better, so choose −5.

## Tested on two tones

We shifted a 10-second file, with 440 Hz on the left and 1,000 Hz on the right, by 3 semitones. The tones came back at 523.25 and 1,189.20 Hz, exactly where the C above and its partner should be, and the length was still 10.0000 seconds. At −12 they were 220.00 and 500.00 Hz. The allowed error in our tests is 1 cent.

## Why voices turn into chipmunks

A voice has a pitch and also a colour, which comes from the size of the mouth and throat. This tool moves both together. Up to about 3 semitones that sounds natural. Beyond that a raised voice seems to belong to a smaller person and a lowered one to a giant. For a cartoon or a disguise that is the point, but a disguise made this way is weak: anyone can shift it back.

## Drums, basses and other hard cases

Shifting is done by stretching the sound and then playing it at another rate. Sharp attacks lose some of their snap in the first step, so a drum loop suffers more than a string pad. With large downward shifts the highest part of the sound goes missing, because nothing above the original top is there to move down.

For a single voice without music, Speech only keeps consonants clearer. For a full song leave Music or mixed sound. A four-minute stereo song needed about 13 seconds on our test computer. The longest file is about 75 minutes of stereo, and half of that for a shift of an octave up.`,
	features: [
		"Shifts by up to 24 semitones up or down",
		"Accepts fractions of a semitone for fine tuning",
		"Keeps the length to the sample",
		"Pitch accurate within 1 cent in our tests",
		"One method for full songs and one for a single voice",
		"Shows the frequency factor with the result",
	],
	howToUse: {
		name: "How to change the pitch of a song",
		steps: [
			{ name: "Load the song", text: "Add the file under Audio or video file." },
			{ name: "Enter the shift", text: "Fill in Shift in semitones: positive is higher, negative is lower." },
			{ name: "Choose how it is processed", text: "Set Sound type to Speech only for a voice alone, and pick WAV or MP3 under Save as." },
			{ name: "Shift and compare", text: "Press Shift pitch, play the result, and adjust the number if the key is not right yet." },
		],
	},
	faqs: [
		{ question: "How do I transpose a song into another key?", answer: "Count the piano keys between the two notes, black ones included, and enter that number. From D to F is 3." },
		{ question: "Does this also change the speed?", answer: "No. Length and tempo stay the same. Change Audio Speed Without Changing Pitch does the opposite job." },
		{ question: "How do I convert music to 432 Hz?", answer: "Enter −0.32. That lowers a recording tuned to A = 440 Hz by the right amount, provided it was tuned to 440 Hz in the first place." },
		{ question: "Which shift makes a voice sound deeper?", answer: "Try −2 to −4. Lower values soon sound artificial." },
		{ question: "Can I shift the vocals and leave the band as it is?", answer: "No. The whole mix moves together, so you would need the vocals as a separate file." },
	],
	seoDescription: "Raise or lower the pitch of a song or voice by semitones and keep its length. Fine tuning in cents, WAV or MP3 output, and no upload needed.",
};
