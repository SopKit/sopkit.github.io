import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a number and get the sound of a telephone keypad dialling it, as a WAV file. All sixteen signals are there: 0 to 9, star, hash, and the letters A to D that ordinary phones leave out.

## Two tones per key

DTMF stands for dual-tone multi-frequency. Every key sends two tones together, one for its row and one for its column:

- Rows: 697 Hz for 1 2 3, 770 for 4 5 6, 852 for 7 8 9, 941 for star 0 hash
- Columns: 1209, 1336 and 1477 Hz, and 1633 Hz for A B C D

So 5 is 770 Hz plus 1336 Hz. Two at a time was a safety measure: a voice or a whistle rarely hits both frequencies at once, so the exchange does not mistake talking for dialling. The page lists the pair for every digit you typed.

## An example

5551234 with the preset lengths gives a file of 1.53 seconds. That is seven tones of 0.15 seconds and six pauses of 0.08.

These lengths are comfortable for most equipment. If a receiver misses digits, make both longer, for example 0.2 and 0.1. Two identical digits in a row need the pause most of all, since without it they sound like one long key.

## Where people use such a file

- Testing an answering machine, a phone menu or a decoder that you are building
- Sounds for a film, a game or a radio play
- Radio: some repeaters are controlled with tones
- Lessons on frequencies: put the file into a spectrogram and the two lines of each digit appear

## Can it dial for me?

On an old landline, holding a speaker to the microphone of the handset used to work, and often still does. Mobile and internet calls are another matter. Their voice compression can damage the tones, and phones send digits as data instead. In a menu, use the keypad of the phone.

## Level and format

The Volume setting controls the sum of both tones. At 50 the peak is at half scale, which leaves room for mixing with other sounds. Both tones have the same strength, and the file is mono with 48,000 samples per second.`,
	features: [
		"Digits 0 to 9, star, hash and A to D",
		"Lists the two frequencies of each key you use",
		"Tone length and pause can be set separately",
		"Soft start and stop for every tone, so there are no clicks",
		"One WAV for the whole number, up to two minutes",
	],
	howToUse: {
		name: "How to make DTMF tones",
		steps: [
			{ name: "Type the digits", text: "Enter them under Keypad digits. Spaces are ignored, other signs such as a plus are refused." },
			{ name: "Set the timing", text: "Keep Tone length and Gap, or make them longer for a slow receiver." },
			{ name: "Create the file", text: "Press Make the tones, listen, and download keypad-tones.wav." },
		],
	},
	faqs: [
		{ question: "What are the A, B, C and D keys for?", answer: "They belonged to a US military phone network, where they set the priority of a call. Today radio amateurs and some control systems use them." },
		{ question: "How do I enter an international number?", answer: "Replace the plus with the digits you would dial, such as 00 in Europe and India or 011 in the United States." },
		{ question: "Can it recognise the digits in a recording?", answer: "No, it only makes tones. A spectrogram shows them, and you can read the two frequencies there." },
		{ question: "Is a dial tone included?", answer: "No. In the US it is 350 and 440 Hz together, which are not DTMF signals." },
		{ question: "Which standard defines the frequencies?", answer: "Recommendation Q.23 of the ITU, the telecommunication agency of the United Nations." },
	],
	seoDescription: "Turn any number into telephone keypad tones and save them as WAV. Lists both frequencies per key and lets you set the tone length and the gap.",
};
