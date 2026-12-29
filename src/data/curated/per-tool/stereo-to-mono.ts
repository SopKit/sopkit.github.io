import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a stereo recording into one channel, keep only its left or right side, swap the two sides, or copy a mono file to both speakers. The most common use is a voice that plays in one ear only: choose the side that has the voice, and it is heard everywhere at full volume.

## Which option do you need?

- Mix to mono: both sides matter, as with music, a room recording or an interview with one person on each side.
- Left channel only or Right channel only: one side is silent, noisy, or holds something you do not want.
- Swap left and right: headphones or cables were connected the wrong way round.
- Mono to two channels: a program or device insists on two channels. The sound stays in the middle and does not become wider.

## What mixing does to the volume

Mixing adds left and right and halves the sum, so it can never overload. Three things follow.

A sound that is the same on both sides keeps its level. A sound on one side only drops by 6 dB. In our test a tone that peaked at −6.02 dBFS on the left alone came out at −12.04 after mixing and at −6.02 with Left channel only.

The third is the surprising one. If the two sides are mirror images, one going up where the other goes down, they cancel. A file like that turned into complete silence in our test. It happens with a wrongly wired cable and with some stereo-widening effects. The page compares the sides first and warns you when they are close to opposite.

## Why use mono at all?

- A single microphone records one voice. Two identical channels double the size of a WAV and add nothing.
- Phone systems and many speech recognition programs expect one channel.
- Shop and event loudspeakers often play one channel, so parts that exist only on the other side are lost.

The WAV for a 10-second stereo file went from 1.76 MB to 0.88 MB.

## Surround sound

A 5.1 file, such as the sound of a film, is brought down to two channels before it is mixed. The centre channel, which carries the dialogue, is included at the usual 3 dB below the front. The bass effects channel is left out, which is standard practice for this step. Left channel only takes the front left speaker and nothing else.

Music loses its width in mono, and there is no way back to the original stereo from the mixed file. Keep the source.`,
	features: [
		"Mix, pick a side, swap sides or duplicate a mono file",
		"Warns when left and right would cancel each other",
		"Tells you when one side is silent or both sides are the same",
		"Mixes without clipping",
		"Folds 5.1 sound down with the dialogue channel included",
		"Keeps the sample rate and length, saves WAV or MP3",
	],
	howToUse: {
		name: "How to convert stereo to mono",
		steps: [
			{ name: "Add a file", text: "Drop an audio file or a video under Audio or video file." },
			{ name: "Choose the output", text: "Leave Output at Mix to mono, or pick Left channel only if the sound is on the left." },
			{ name: "Convert", text: "Press Convert channels and read the note about the source. It tells you if another option fits better." },
			{ name: "Download", text: "Play the result and save it as the WAV or MP3 you chose under Save as." },
		],
	},
	faqs: [
		{ question: "How do I fix audio that plays in one ear only?", answer: "Choose Left channel only or Right channel only, whichever side has the sound. Players send a mono file to both ears." },
		{ question: "Does mono sound worse than stereo?", answer: "For one voice there is no difference. Music loses the sense of space, and instruments placed at the sides become quieter." },
		{ question: "Why did my mono file come out quieter?", answer: "The sound was mainly on one side, and the mix halves it. Take that side alone to keep the level." },
		{ question: "Can I turn mono into real stereo?", answer: "No. Mono to two channels puts the same sound on both sides. Where each instrument stood is not in the file." },
		{ question: "How can I tell whether a stereo file is really mono?", answer: "Convert it and read the note. If both sides are the same, the page says that the file was mono in two channels." },
	],
	seoDescription: "Convert stereo to mono, keep only the left or right channel, or swap sides. Fixes sound in one ear and warns when the two channels would cancel out.",
};
