import type { ManualToolContent } from "../../tool-manual-content";

// Timings and file sizes were measured on a desktop computer without a graphics card, with the compact model and the voice Heart.
export const content: ManualToolContent = {
	whatItIs: `Hear a text spoken, or turn it into a sound file you can put under a video. The two tabs do these two jobs in different ways, and it helps to know which one you need.

## Make an audio file

This tab uses Kokoro, an open voice model with 82 million parameters. Your browser downloads it once, about 90 MB in the compact version, and then runs it on your own computer. The script is not sent anywhere. You get 28 English voices, American and British, and the result can be saved as MP3 or WAV.

Kokoro can only speak for about half a minute at a time. A longer script is therefore spoken sentence by sentence and joined, with a short pause wherever you left an empty line.

## Read aloud now

This tab starts at once and needs no download. It uses the voices that are already on your phone or computer, so it can also read Hindi, Spanish or any other language that is installed there. Long texts are read in pieces, and Pause, Resume and Stop work between them.

The browser does not hand over the sound of these voices. That is why there is no download button here, on this page or any other that uses them.

Some browsers add voices with the word "online" in the list. They are spoken by a server of the browser maker, which receives the text.

## How long an audio file takes

A text of 1,514 characters, about 300 words, was spoken in 6 parts:

- Length of the speech: 1 minute 31 seconds
- Time to make it: 5 minutes 28 seconds, on a busy desktop computer without a graphics card
- MP3: 1.09 MB
- WAV: 4.36 MB

So making the file takes longer than listening to it. The parts are finished one after another, and "Stop and keep what is ready" gives you everything done up to that moment. The larger model is meant for computers with a graphics card and WebGPU.

## Getting a better reading

- Write numbers and abbreviations the way they should be said: "nineteen ninety-eight", "Doctor Rao".
- Short sentences sound calmer. A comma makes a small break.
- If a name comes out wrong, spell it by sound, for example "Shiv-awn" for Siobhan.
- Try one sentence with several voices first, before you make the whole script.`,
	features: [
		"28 English voices with American or British accent",
		"MP3 and WAV download",
		"Scripts of up to 4,096 characters, about four minutes of speech",
		"Pace from 0.5 to 2 times",
		"Stops on request and keeps the finished part",
		"Reads aloud in every language installed on your device",
	],
	howToUse: {
		name: "How to turn text into an MP3",
		steps: [
			{ name: "Enter the script", text: "Paste it into Text to read aloud. Leave an empty line where the voice should pause." },
			{ name: "Load the voice model", text: "Stay on the tab Make an audio file and press Download and prepare. The next visit uses the copy in your browser." },
			{ name: "Choose a voice", text: "Take Heart, Fenrir, Emma or George, or open the list of all 28 voices, and set the speaking pace." },
			{ name: "Make and save it", text: "Press Generate voiceover, listen to the result, then press Download MP3 or Download WAV." },
		],
	},
	faqs: [
		{ question: "Can I download the voice of my phone or computer?", answer: "No. Browsers only let a page play those voices, not record them. Use Make an audio file when you need a file." },
		{ question: "Can it make a file in Hindi or another language?", answer: "Not a file. The model here speaks English only and the page refuses other scripts, because the result would be nonsense. Read aloud now can speak Hindi if a Hindi voice is installed." },
		{ question: "May I use the audio in a video that earns money?", answer: "The Kokoro model is published under the Apache 2.0 licence, which allows commercial use. Check the rules of your platform as well: some ask you to mark computer-made voices." },
		{ question: "Why is the voice list empty?", answer: "The device has no voices the browser can use. This is common on Linux until speech-dispatcher and espeak-ng are installed. On Android, look for the Google speech app in the Play Store." },
		{ question: "Does it work without a connection?", answer: "Making a file does, as long as the page is open and the model has been loaded. The voices marked online do not." },
		{ question: "Can it copy my own voice?", answer: "No. Only the 28 built-in voices are available, and nothing you type or play here is used to train one." },
	],
	seoDescription: "Turn text into an MP3 or WAV with 28 English voices that run on your device, or have it read aloud in any language your phone or computer speaks.",
};
