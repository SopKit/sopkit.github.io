import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Tune a guitar, bass or ukulele with the microphone of your phone or computer. Press Start tuner, allow the microphone, pluck one string, and the page names the note and tells you to tighten or loosen the string.

Standard guitar tuning, from the thickest string to the thinnest, with A at 440 Hz:

- E2: 82.41 Hz
- A2: 110.00 Hz
- D3: 146.83 Hz
- G3: 196.00 Hz
- B3: 246.94 Hz
- E4: 329.63 Hz

## Reading the needle

The scale runs from 50 cents low to 50 cents high. A cent is a hundredth of a semitone, the step from one fret to the next. The green zone is 5 cents either way, and few people can hear an error smaller than that on a single plucked note. If the string is further off than the scale shows, the text says by how many semitones.

Always finish by tuning upwards. If you are too high, loosen the string until it is clearly low, then come back up. That takes the slack out of the tuning peg, which would otherwise let the string slip flat a minute later.

## How exact it is

We played eight plucked notes with known pitches into the tuner, some of them wrong on purpose. An A string 20 cents low read 20 low, a B string 35 cents high read 35 high, and all eight middle readings were right to the cent. Single readings moved by up to 4 cents on the low E and by 2 cents or less on most other strings, so watch where the needle settles and ignore the first instant after the pluck, when a string really is a little sharp.

That test used clean recordings. A noisy room or two strings ringing together gives worse readings or none at all. Rest your hand on the strings you are not tuning.

## Other tunings

The Tuning list has drop D, half a step down, a full step down, DADGAD and open G for guitar, four-string bass, and ukulele with a high G. Any note (chromatic) shows whichever note is nearest, for violins, mandolins or voices.

After fitting new strings, choose the string by name under String to tune. In automatic mode a string that is several notes too low is taken for its neighbour, and you could tighten it until it breaks. A named string is always compared with its own target.

## Tuning by ear, and other references

Play next to each string gives its note through the speaker. It is useful when the microphone is refused, and good practice for your ear. The tone lasts three seconds. Wait until it is over before you read the needle, because the microphone hears it too.

Reference A4 moves every target. Leave it at 440 unless the people or the recording you play with use something else, such as 442 in many orchestras. At 432 Hz, the low E should read 80.91 Hz.

## If nothing happens

Low bass notes are the hardest for a phone: its microphone may barely pick up the 41 Hz of a bass E. The tuner works from the repeat of the whole wave and not from the lowest tone alone, so it usually still finds the note, but hold the phone close to the speaker or the body. With an electric guitar that is not plugged in, hold the phone almost at the strings.`,
	features: [
		"Guitar in six tunings, four-string bass, ukulele and a chromatic mode",
		"Says in words whether to tighten or loosen the string",
		"Shows the pitch in hertz, the target and the error in cents",
		"One string can be fixed by name, for new or very loose strings",
		"Reference tones for tuning by ear",
		"Reference pitch from 415 to 466 Hz",
	],
	howToUse: {
		name: "How to tune a guitar with the microphone",
		steps: [
			{ name: "Start", text: "Press Start tuner and allow the microphone when the browser asks." },
			{ name: "Pick the tuning", text: "Leave Tuning on standard, or choose drop D, bass, ukulele or another entry." },
			{ name: "Pluck one string", text: "Let it ring and keep the others quiet. The large letter shows the string the tuner heard." },
			{ name: "Turn the peg", text: "Follow the text until the needle rests in the green zone and it says In tune." },
			{ name: "Check again", text: "Go through all the strings a second time, since tightening one can lower the others." },
		],
	},
	faqs: [
		{ question: "Is my sound recorded or sent anywhere?", answer: "No. The page reads the microphone a fraction of a second at a time to find the pitch, and keeps nothing. Stop tuner turns the microphone off." },
		{ question: "Why does it show the wrong string?", answer: "The string is so far off that it is closer to another one. Choose the string you are turning under String to tune." },
		{ question: "Why does the guitar still sound off when every string is in tune?", answer: "Old strings, a string not yet stretched, or frets that are slightly out can make chords sour. Compare the open string with the same string at the 12th fret: both should give the same note." },
		{ question: "Can I tune a 12-string guitar?", answer: "Yes, one string at a time. Use Any note for the thin strings that sound an octave higher." },
		{ question: "Does it work with an electric guitar?", answer: "Yes. Put the microphone near the amplifier with a clean sound, or close to the strings if it is not plugged in. Distortion makes the pitch harder to read." },
		{ question: "Should I tune to 432 Hz?", answer: "Only if you want to, or if you play along with something recorded that way. 440 Hz is the usual standard, and a guitar at 432 will clash with instruments tuned to it." },
	],
	seoDescription: "Tune guitar, bass or ukulele with your microphone. See the note, the error in cents and which way to turn the peg. Includes drop D, DADGAD and open G.",
};
