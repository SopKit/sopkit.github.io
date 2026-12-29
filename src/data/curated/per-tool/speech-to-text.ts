import type { ManualToolContent } from "../../tool-manual-content";

// The one-minute talk, the French clip and the Hindi clip are recordings of real speakers. Times are from a desktop computer without a graphics card.
export const content: ManualToolContent = {
	whatItIs: `Record yourself or add a file, and get the words as text you can correct and save. The listening is done by Whisper, a speech model from OpenAI that runs inside your browser here. The model is downloaded; your recording is not uploaded, neither to us nor to Google or OpenAI.

That is the difference from the dictation button many pages offer. In Chrome that button usually sends your voice to a Google server, and some browsers do not offer it at all. This page does not use it.

## Which model to choose

A one-minute piece of a talk, recorded in front of an audience, went through two of them:

- Base (80 MB) wrote 177 words in 21 seconds. One phrase was wrong: "things stay civil" became "things taste civil".
- Tiny (40 MB) kept up for about two thirds. Then it lost the speaker and made up sentences that nobody had said.

Take Base unless the download is a problem. Small (250 MB) needs three to four times as long and pays off with languages Base handles poorly. A Hindi question about chillies shows it: Base wrote it in Urdu letters, Small in Hindi letters with a few spelling mistakes. A short French sentence was right with both.

## The language matters

For Base and Small, set the language that is spoken in the recording. The page starts with the language of your browser. With the wrong setting, Whisper forces the sounds into the wrong language and the text is useless.

## What gets better results

- Hold the phone or microphone close to the speaker.
- One person at a time. When people talk over each other, words get lost.
- Read the result against the recording before you quote it. Names, numbers and technical terms are the usual mistakes, and a wrong word looks as confident as a right one.

## Limits

The transcript has no times and does not say who is speaking. A file can be up to 60 minutes long. Quiet stretches are skipped, and the text appears piece by piece, so you can stop early and keep what is there.`,
	features: [
		"Audio stays on your device",
		"Files of up to 60 minutes, or a recording from the microphone",
		"MP3, WAV, M4A, OGG, WebM, FLAC, AAC and the sound of MP4 videos",
		"99 languages with the models Base and Small",
		"Text appears while it is still listening",
		"Edit the transcript, copy it or save it as a text file",
	],
	howToUse: {
		name: "How to turn a recording into text",
		steps: [
			{ name: "Load a model", text: "Leave Whisper Base selected and press Download and prepare. This happens once; later visits use the copy in your browser." },
			{ name: "Set the language", text: "Choose it under Language spoken in the recording." },
			{ name: "Add the sound", text: "Drop a file on the box, or press Start recording, speak, and press Stop recording." },
			{ name: "Get the text", text: "Press Transcribe audio, correct the transcript, then use Copy text or Save .txt." },
		],
	},
	faqs: [
		{ question: "Is my recording sent to a server?", answer: "No. Only the model files are fetched, from huggingface.co and cdn.jsdelivr.net. The sound is read and turned into text in your browser." },
		{ question: "How long does an hour of audio take?", answer: "One minute of speech took about 20 seconds with Base on a desktop computer, so an hour takes roughly 20 minutes there. A phone is likely to need longer." },
		{ question: "Does it work in Firefox and Safari?", answer: "It does not depend on the speech recognition of the browser, so Firefox is not left out. We tested it in Chromium. An older phone may not have enough memory for Small." },
		{ question: "Can it transcribe a video?", answer: "Yes, for MP4 and WebM files with sound. Only the sound is used. A YouTube link will not work, since the page needs the file itself." },
		{ question: "Can it write subtitles?", answer: "Not directly, because the text has no times. The transcript can be the starting point for an SRT file you time in a subtitle editor." },
		{ question: "Why does it write words I never said?", answer: "Whisper always looks for words, also in noise, music or unclear speech. Try a larger model, check the language setting, and cut out parts without speech." },
	],
	seoDescription: "Turn a recording into text on your own device with Whisper. Up to 60 minutes per file, 99 languages, microphone or MP3, WAV, M4A and MP4. No upload.",
};
