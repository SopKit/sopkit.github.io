import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Add a fade in, a fade out or both to a song, a voice-over or the sound of a video. Enter how many seconds each should last, press Add fades, and save the file. Everything between the fades is left as it was.

## How long should a fade be?

- 0.01 to 0.05 seconds: removes the click at a cut that falls in the middle of a wave. Nobody hears it as a fade.
- 0.5 to 1 second: a soft start for spoken word.
- 2 to 4 seconds: an ending for background music under a video.
- 6 to 10 seconds: the classic ending of a pop song that fades over the chorus.

For a ringtone, a short fade in of 0.3 seconds and a fade out of 1 second work well.

## The shape

The volume rises and falls in a straight line. Halfway through a fade the signal is at half its size, which is 6 dB lower and still sounds fairly loud. Most of the drop is therefore heard near the end. If a fade out seems to come too late, make it longer.

We put 2 seconds in and 3 seconds out on a steady tone of 10 seconds. One second from the start the peak was half of the full level, and so it was 1.5 seconds before the end. The middle was unchanged.

## Order matters

Cut first, fade second. A fade is tied to the start and the end of the file, so if you trim it later, you cut the fade away. To fade at 1:30, trim the file to 1:30 and then add the fade out here.

Volume comes before the fade as well. Normalising afterwards does not harm the shape, but a compressor or automatic volume control would lift the quiet part again.

## Loops and crossfades

This page fades one file. It does not blend the end of one song into the start of the next; Audio Joiner puts files after each other. Do not add fades to a loop either, because each repeat would then dip to silence.

If both fades together are longer than the file, they overlap and the sound never reaches full volume. The result tells you when that happens.`,
	features: [
		"Separate lengths for the fade in and the fade out",
		"Accepts very short fades for removing clicks",
		"Leaves the volume between the fades as it is",
		"Works on stereo and surround sound with the same curve on every channel",
		"Says so when the two fades overlap",
		"WAV or 192 kbps MP3 output",
	],
	howToUse: {
		name: "How to fade audio in and out",
		steps: [
			{ name: "Add the sound", text: "Choose a file under Audio or video file. Trim it beforehand if it needs a shorter ending." },
			{ name: "Set the lengths", text: "Type the seconds for Fade in and Fade out. Use 0 for a side that should stay as it is." },
			{ name: "Apply", text: "Press Add fades, listen to the start and the end, and download the result." },
		],
	},
	faqs: [
		{ question: "Can I add only a fade out?", answer: "Yes. Set Fade in to 0 and enter a length for Fade out." },
		{ question: "How do I fade the sound of a video?", answer: "Drop the video here and you get its sound with the fades as an audio file. The picture is not kept, so put the sound back in a video editor." },
		{ question: "Why does my song still end suddenly?", answer: "Many songs finish with a second or two of silence, and the fade then runs mostly over nothing. Trim the silence first or use a longer fade." },
		{ question: "Is a fade out the same as lowering the volume?", answer: "No. Lowering the volume affects the whole file evenly, while a fade changes it step by step at one end." },
		{ question: "Does saving as MP3 affect the fade?", answer: "The shape stays the same. MP3 only compresses the sound again, so choose WAV if you will keep editing." },
	],
	seoDescription: "Add a fade in or fade out of any length to a song, voice recording or video sound. Set the seconds, listen, and save the result as WAV or MP3.",
};
