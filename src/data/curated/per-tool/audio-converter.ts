import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This page turns MP3, M4A, OGG, Opus, FLAC and the sound of videos into WAV. Leave the settings alone and the WAV keeps the sample rate and channels of the source at 16 bits, which is what most editors, samplers and CD programs expect.

## What changes and what does not

A WAV made from an MP3 sounds like the MP3. The detail that compression removed is gone, and unpacking the file does not restore it. What you gain is a file that opens nearly everywhere and can be cut and saved many times without further loss.

The price is size. WAV needs sample rate × bytes per sample × channels for every second. A 10-second stereo MP3 of 241 KB became a WAV of 1,764,044 bytes: 44,100 × 2 × 2 × 10, plus a 44-byte header.

## Picking a sample rate

Same as the file is right unless something asks for another rate.

- 44,100 Hz is the audio CD rate.
- 48,000 Hz is standard for video, so choose it for a film or stream project.
- 16,000 Hz with Channels on Mono is a common request of speech recognition programs.
- 8,000 Hz is the traditional telephone rate, used for hold messages and voice menus.

A recording can only contain sound up to half its sample rate. Going down therefore needs a filter. Without one, high sounds fold back as false low ones: a 10,000 Hz tone taken straight to 8,000 Hz turns into a loud 2,000 Hz whistle. With our 10,000 Hz test tone, the converted file was silent apart from a faint tick at the start, as it should be. Going up in rate adds no detail; it only makes the file fit a project.

## 16, 24 or 32 bits

16-bit PCM has a noise floor near −96 dB and is enough for a finished file. 24-bit PCM gives an editor more room before rounding can be heard, for half as much data again. 32-bit float is what audio programs use inside. Sound above full scale is still cut off at 0 dBFS here, so float does not rescue a clipped source.

## Several files

You can add a list. Each becomes a WAV with the same name, and a file that cannot be read is listed with the reason while the others finish. One file may hold about 75 minutes of stereo at 44,100 Hz, because it is unpacked in memory.

WMA, AMR, AIFF and Apple Lossless files were refused in our Chrome test. Tags and cover art are not copied.`,
	features: [
		"Opens MP3, M4A, AAC, OGG, Opus, FLAC and WAV, and the sound of MP4, MOV, WebM and MKV",
		"Keeps the true sample rate of the source, read from the file itself",
		"Nine fixed rates from 8,000 to 192,000 Hz with filtering against false tones",
		"16-bit, 24-bit and 32-bit float WAV",
		"Mono or stereo output, with 5.1 sound folded down",
		"Converts several files in one run",
	],
	howToUse: {
		name: "How to convert MP3 to WAV",
		steps: [
			{ name: "Add files", text: "Drop one or more files under Audio or video files." },
			{ name: "Check the settings", text: "Keep Same as the file, or choose the Sample rate, WAV format and Channels that your program asks for." },
			{ name: "Convert", text: "Press Convert to WAV. The line under each player shows the source format and the new one." },
			{ name: "Save", text: "Press Download next to a file, or Download All for a ZIP." },
		],
	},
	faqs: [
		{ question: "Does converting MP3 to WAV improve the sound?", answer: "No. It sounds the same as the MP3. It only stops further loss when you edit and save the file again." },
		{ question: "How do I make a 16 kHz mono WAV?", answer: "Set Sample rate to 16000 Hz (speech recognition) and Channels to Mono, keep 16-bit PCM and convert. One minute is about 1.9 MB." },
		{ question: "Why is there no MP3 output?", answer: "This page makes uncompressed files only. For WAV to MP3, use the MP4 to MP3 converter, which takes audio files as well." },
		{ question: "Is 192,000 Hz better than 48,000 Hz?", answer: "Not for a file recorded at a lower rate. The extra samples are calculated from the existing ones, and the file is four times as large." },
		{ question: "Can it write FLAC or OGG?", answer: "No, WAV only. FLAC holds the same sound in roughly half the space, but this page has no FLAC encoder." },
	],
	seoDescription: "Convert MP3, M4A, OGG, Opus and FLAC to WAV in your browser. Keep the source sample rate or set 8 to 192 kHz, in 16, 24 or 32 bits, mono or stereo.",
};
