import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a sound file around so that it plays from the end to the start. Add the file, press Reverse audio and listen to the result on the page before you download it.

## What changes and what does not

Only the order changes. Length, pitch and overall loudness stay the same, and reversing twice gives the original back. We ran a file with four notes going up, one second each. The result has the same four notes going down, still four seconds long.

What sounds so odd is the shape of each sound. A piano note normally starts hard and dies away slowly. Backwards it swells out of nothing and stops dead. Speech turns into something like a foreign language, because vowels stay recognisable while consonants flip.

## Things people use it for

- A reverse cymbal or a reversed piano chord that leads into a chorus
- Checking a song for hidden messages
- The backwards singing game: record a phrase, reverse it, imitate what you hear, record that and reverse it again
- Sound design, such as suction, magic or time running backwards
- A short reversed piece before a cut in a video

## Making a riser from a cymbal

Trim a single crash so that it starts right at the hit and ends when it has faded away. Reverse it. The hit is now at the very end, so place the end of the clip exactly on the first beat of the chorus. If the ending clicks, add a fade out of 0.02 seconds.

For a reversed echo that comes before a word, reverse the word, add echo or reverb in an audio editor, and reverse the result back here. The echo then runs ahead of the voice.

## Formats

WAV returns every sample untouched, only in the opposite order. MP3 is smaller and plays anywhere, but is compressed again. If you plan to reverse twice, as in the singing game, stay with WAV in between.

Stereo files keep left on the left. The whole file is reversed in one piece, so to turn around a single word you cut it out first.`,
	features: [
		"Reverses the whole file, sample by sample",
		"Same length, pitch and level as before",
		"Stereo sides stay where they were",
		"Plays the result on the page",
		"Works with a voice memo, a song or the sound of a video",
	],
	howToUse: {
		name: "How to play audio backwards",
		steps: [
			{ name: "Add a file", text: "Drop it on the box. For one word or one drum hit, trim it before." },
			{ name: "Reverse", text: "Press Reverse audio. There are no settings except Save as." },
			{ name: "Listen and save", text: "Use the player, then Download." },
		],
	},
	faqs: [
		{ question: "How do I hear what a reversed message says?", answer: "Reverse it once more. A second pass restores the original order." },
		{ question: "Can I reverse a voice message from my phone?", answer: "Yes. Save the message as a file first, then open it here. M4A and OGG voice messages work in current browsers." },
		{ question: "Does it reverse the video as well?", answer: "No. From a video you get the reversed sound as an audio file." },
		{ question: "Why is there silence at the start now?", answer: "Your file ended with silence, and that part comes first after reversing. Trim the ending of the original." },
		{ question: "Will the reversed file be larger?", answer: "A WAV depends only on the length, so it is as large as any WAV of the same length. It is larger than the MP3 you started from." },
	],
	seoDescription: "Play any audio file backwards and save the result. Same length and pitch, only the order is turned around. For risers, games and hidden messages.",
};
