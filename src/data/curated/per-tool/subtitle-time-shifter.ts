import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Move all subtitles of an SRT or VTT file forwards or backwards by some seconds. Use it when the text appears too early or too late by the same amount during the whole film.

## Finding the right number

Play the video and look for a sentence whose first word you can see being spoken. Note the time in the video, and read the time of the same line in the subtitle file.

- Text too late: enter a negative number. If it comes 2.5 seconds after the voice, that is -2.5
- Text too early: enter a positive number

Many players help. In VLC, G and H move the subtitles by 50 milliseconds, and the display shows the sum. Enter that value here, and the file is right for good and in every player.

## When a shift is not enough

If the text fits at the start and drifts away towards the end, the file was made for another frame rate. A shift cannot repair that. Use the tool for frame rates, and shift afterwards if there is still a fixed difference.

If it fits until a certain scene and is wrong from there on, the film is another cut, with an added or a missing scene.

## What happens at the beginning

Subtitles that would lie before the start of the film are removed, and one that would begin before zero starts at zero. In SRT files, the numbers are then counted anew. Settings for the position in VTT files are kept.`,
	features: [
		"Seconds with decimals, forwards or backwards",
		"SRT and WebVTT",
		"Keeps positions and styles",
		"Counts SRT numbers anew if lines fall away",
		"Reads a file or pasted text",
	],
	howToUse: {
		name: "How to shift subtitles",
		steps: [
			{ name: "Open the file", text: "An SRT or a VTT file." },
			{ name: "Measure the difference", text: "Compare one spoken line with the time in the file." },
			{ name: "Enter the seconds", text: "Negative if the text comes too late." },
			{ name: "Run and test", text: "Press Run Subtitle Time Shifter and check a line at the end of the film as well." },
		],
	},
	faqs: [
		{ question: "How do I use the new file?", answer: "Give it the name of the video, film.srt next to film.mp4. Most players load it by themselves." },
		{ question: "Can I shift only a part?", answer: "No, the whole file is moved." },
		{ question: "How exact is it?", answer: "To a millisecond." },
		{ question: "Does it change the video?", answer: "No, only the subtitle file." },
	],
	seoDescription: "Shift SRT and VTT subtitles by seconds, forwards or backwards, with decimals. For text that is too early or too late by the same amount.",
};
