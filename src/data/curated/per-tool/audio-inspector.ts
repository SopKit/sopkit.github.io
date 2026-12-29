import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Find out what an audio file really is: container, codec, sample rate, channels, bit rate, length, loudness and peak. Add a file, press Inspect audio, and read the list under the waveform.

## What the list says

The page reads the first part from the file itself and does not go by its name. A file called song.mp3 that is really an M4A is shown as M4A.

- Container and Codec: the wrapping and the compression inside it, for example MKV with AAC
- Sample rate: 44,100 Hz for CDs, 48,000 Hz for video, 8,000 or 16,000 Hz for phone calls
- Average bit rate: file size divided by length. Cover pictures count as well, so it can be a little above the nominal rate
- Loudness: the average over the file in LUFS, the unit streaming services use
- Peak and Average level (RMS): the highest point and the effective level, both against full scale
- Samples at full scale: how many values sit at the very top

## A sample report

For a four-second MP3 of 97,845 bytes the page showed MP3, 4.000 s, 44,100 Hz, mono and 196 kbps, with −9.5 LUFS and a peak of −6.28 dBFS. The file had been encoded at 192 kbps. The other 4 come from the header, the tag and the padding at both ends, which weigh more in such a short file.

## Questions the numbers answer

Is it clipped? A peak of 0.00 dBFS alone is normal for mastered music. Hundreds of samples at full scale mean that the tops of the waves were cut.

Was it upsampled? A 96,000 Hz file can come from a 44,100 Hz one, and nothing in this list gives that away. A spectrogram does, because the space above 22 kHz stays black.

Why does the player refuse it? Compare the codec with what the device supports. Older car radios read MP3 and WMA but not Opus or FLAC.

Is it mono? Channels: 2 only says there are two. If both carry the same sound, the picture shows two identical halves.

## Limits

Title, artist and cover are not listed. The browser has to decode the sound to measure it, so a format it cannot play ends with a message that names the format, for example AVI.`,
	features: [
		"Recognises the format by content, not by file name",
		"Codec, sample rate, channels, bit rate and exact length",
		"Integrated loudness in LUFS, peak and RMS in dBFS",
		"Counts samples at full scale to reveal clipping",
		"Waveform picture with one row per channel",
		"Also reads the sound track of MP4, MOV, MKV and WebM",
	],
	howToUse: {
		name: "How to check the properties of an audio file",
		steps: [
			{ name: "Pick the file", text: "Audio or video, from your device." },
			{ name: "Run the check", text: "Press Inspect audio. Nothing needs to be set." },
			{ name: "Read or copy the list", text: "Select the text under the picture. The waveform can be saved as PNG." },
		],
	},
	faqs: [
		{ question: "How do I see the bit rate of an MP3?", answer: "It is the line Average bit rate. For files with a variable rate, the average is the only single number that makes sense." },
		{ question: "What sample rate should my file have?", answer: "44,100 Hz for music releases and 48,000 Hz for video. Converting up does not improve anything." },
		{ question: "What does −9.5 LUFS mean?", answer: "That is loud. Spotify plays tracks at −14 LUFS, so it would turn this file down by 4.5 dB." },
		{ question: "Can it read ID3 tags?", answer: "No. Your music player or file manager shows the title and artist." },
		{ question: "Why does the length differ from my player?", answer: "Here it is counted from the decoded samples. Players often estimate it from the size and the first frame, which goes wrong with variable bit rates." },
	],
	seoDescription: "Check the codec, sample rate, bit rate, channels, length, LUFS loudness and peak of an audio file, and see whether it is clipped.",
};
