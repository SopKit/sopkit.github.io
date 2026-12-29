import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Change the bass, middle and treble of a sound file with ten sliders and hear each change while the file plays. When it sounds right, press Apply equalizer and download the new version.

## Which slider does what

- 31 and 63 Hz: rumble, kick drum, the felt part of a bass. Laptops and phones cannot play this
- 125 and 250 Hz: warmth. Too much sounds boomy, like a voice in a barrel
- 500 Hz and 1 kHz: body, and the nasal or boxy tone of cheap microphones
- 2 and 4 kHz: clarity of speech, attack of guitars. Also where a sound becomes tiring
- 8 and 16 kHz: "s" sounds, cymbals, air, and hiss

Each step is one octave. The filters overlap, so neighbours add up: with 31 Hz at +6, 63 Hz at +5 and 125 Hz at +4, a tone at 62.5 Hz came out 7 dB louder, not 5.

## Turn down before you turn up

If a voice is dull, lowering 125 and 250 Hz by 3 dB often works better than raising the treble, and it adds no hiss. Changes of 2 to 4 dB are usually enough. When you need 10, the recording itself is the problem.

Use the switch Equalizer on while listening to compare with the original. The ear gets used to a new sound within a minute, so switch often.

## Room for the boost

Raising a band can push the sound past full scale. The finished file is then turned down as a whole, and the page says by how much. In the test above the tone was already near the top, so the result was lowered by 4.0 dB. That is why a bass boost can make a loud song seem quieter: the ceiling is fixed, and the bass takes more of it.

## The presets

They are starting points. Less rumble and Less hiss only cut, so they are safe for recordings. Clearer speech removes what lies below the voice and lifts 2 and 4 kHz. Small speaker drops the deepest notes that a phone cannot play and strengthens the octaves above. Rock lifts both ends.

An equalizer cannot take out a second voice, an echo or a noise that shares its frequencies with the speech.`,
	features: [
		"Ten bands from 31 Hz to 16 kHz, ±12 dB in half steps",
		"Live playback while you move the sliders",
		"On and off switch for a fair comparison",
		"Eight presets for speech, music and small speakers",
		"Lowers the file when a boost would distort, and tells you",
		"Saves MP3 or WAV, also from the sound of a video",
	],
	howToUse: {
		name: "How to equalize an audio file",
		steps: [
			{ name: "Open and play", text: "Add the file and press play on its player." },
			{ name: "Start from a preset", text: "Pick the one closest to your aim, or stay with Flat." },
			{ name: "Adjust the bands", text: "Move one slider at a time while the sound plays, and flip the switch to compare." },
			{ name: "Save", text: "Choose the format, press Apply equalizer and download the result." },
		],
	},
	faqs: [
		{ question: "What are good settings for a voice?", answer: "Cut 31 and 63 Hz fully, lower 250 Hz by 2 dB and raise 4 kHz by 3 dB. If the \"s\" becomes sharp, take 8 kHz down a little." },
		{ question: "Does this change the sound of my whole computer?", answer: "No, only the file you open. For everything that plays you need an equalizer in the system or the audio driver." },
		{ question: "Which sliders boost the bass?", answer: "63 and 125 Hz for speakers and headphones. 31 Hz only matters with a subwoofer." },
		{ question: "Why do some bands have no effect?", answer: "The file has nothing there. Phone recordings end near 4 or 8 kHz, so the 16 kHz slider has nothing to raise." },
		{ question: "Can I save my own setting?", answer: "Not on the page. Write the ten values down to use them again." },
	],
	seoDescription: "Shape the sound of an audio file with a 10-band equalizer. Move the sliders while it plays, start from presets for speech or bass, save MP3 or WAV.",
};
