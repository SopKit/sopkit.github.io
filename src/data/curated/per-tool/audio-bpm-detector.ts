import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Find the tempo of a song from its file. Drop the track, press Find the BPM, and you get the beats per minute, the time of the first beat and a word on how steady the beat is.

## How it listens

The page looks for attacks: moments when some part of the sound suddenly gets stronger, such as a kick, a snare or a strummed chord. That gives a curve with a spike per hit. It then tests which spacing of beats lines up best with those spikes, over one, two, four and eight beats at once. Voices and long chords produce few spikes, so they hardly disturb the count.

By default the first 60 seconds are used. That is enough for most tracks and keeps it quick.

## Checked with known tempos

Drum loops made at 90, 128 and 174 BPM were read as 90, 128 and 174, with the first beat found to within 0.01 seconds. In a larger run with 98 generated patterns, some of them with shaky timing, 85 were exact and 13 came out at half or double. None was wrong in any other way.

## Half or double?

Those 13 show the one real weakness of every tempo detector. A drum-and-bass track at 174 can be counted at 87, and both are right. The result therefore names the alternative.

You can also settle it beforehand. Slowest tempo and Fastest tempo open at 70 and 180. For hip-hop, 60 to 110 avoids doubled readings. For drum and bass, 140 to 190 avoids halved ones. With 100 to 200 set, our 90 BPM loop was reported as 180, as it should be.

## When the result looks wrong

- Low steadiness: the song has a live drummer, changes tempo or has no clear beat
- A long intro without drums: enter 45 under Start listening at
- Classical music, ambient and spoken word: there may be no tempo to find

A decimal such as 127.9 in dance music usually means 128 and a slightly stretched file. In a recording made without a click track, decimals are real.

## Using the numbers

The first beat is where you place the grid in a music program or DJ software. One beat in milliseconds is also the delay time for an echo in time with the music: at 128 BPM that is 469 ms, or 234 for eighth notes.`,
	features: [
		"Tempo to a tenth of a beat per minute",
		"Time of the first beat for lining up a grid",
		"Beat length in milliseconds for delay effects",
		"Adjustable tempo range against half and double readings",
		"Can skip a quiet intro",
		"Reports how steady the beat is",
	],
	howToUse: {
		name: "How to find the BPM of a song",
		steps: [
			{ name: "Add the track", text: "MP3, WAV, M4A, or a music video saved on your device." },
			{ name: "Set the range if you know the style", text: "Narrow Slowest tempo and Fastest tempo. Otherwise leave them." },
			{ name: "Skip the intro", text: "Enter a time under Start listening at if the drums come in late." },
			{ name: "Get the tempo", text: "Press Find the BPM and tap along to check it." },
		],
	},
	faqs: [
		{ question: "Is 87 BPM the same as 174 BPM?", answer: "They describe the same music counted in two ways. DJs mostly use the higher number for drum and bass and the lower one for hip-hop." },
		{ question: "Can I use a Spotify or YouTube link?", answer: "No, it needs the audio file itself." },
		{ question: "How accurate is it?", answer: "With a steady beat it is within a few tenths. Songs that speed up or slow down get one average." },
		{ question: "Does it find the key as well?", answer: "No, only the tempo and the first beat." },
		{ question: "How do I change the tempo once I know it?", answer: "Divide the tempo you want by the one you have. From 120 to 128 is 1.067, which you can enter in Audio Tempo." },
	],
	seoDescription: "Find the BPM of a song from an audio file, plus the first beat and the beat length in milliseconds. Set a tempo range to avoid half and double readings.",
};
