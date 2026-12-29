import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Trim an MP3, WAV or M4A file by dragging two handles over its waveform, or cut a piece out of the middle and close the gap. Listen to the selection, then save it as MP3 or WAV.

## Two ways to cut

Keep selection saves the part between the handles and drops the rest. Use it for a ringtone, a sample or one answer from an interview.

Cut it out does the opposite. It removes the part between the handles and joins what is left. That is the quick way to lose a cough, a phone call or an advert in the middle of a recording. The two ends are blended over 5 thousandths of a second, which is too short to notice but enough to avoid a click.

A test file with four notes of one second each shows the difference. With Start 1 and End 3, Keep selection gave 2.00 seconds holding the second and third note. With Start 1 and End 2, Cut it out gave 3.00 seconds: notes one, three and four.

## Hitting the right spot

Drag roughly first, then correct the numbers. Start and End take seconds such as 83.4, or minutes and seconds such as 1:23.4. Hear the result plays the cut without saving anything, so you can move a boundary by a tenth and listen again.

Speech is easiest to cut in the short silence before a word, where the waveform is nearly flat. Music is easiest to cut just before a drum hit, where it jumps up.

## Fades

A cut in the middle of loud music starts and stops hard. Enter 0.5 under Fade in or 2 under Fade out to soften it. A ringtone usually sounds best with a short fade at the start and one of about a second at the end.

## MP3 or WAV?

Choose MP3 for sharing. Every new MP3 loses a little quality, and players can add a few hundredths of a second of silence at the start, because the format works in fixed blocks. Choose WAV if you will edit the piece further, if it has to loop without a gap, or if you will cut it again. In both cases the sample rate and the number of channels stay as they were, except that surround sound becomes stereo in MP3.

Files of an hour or more need a lot of memory, because the whole recording is unpacked first. If a phone gives up on a long file, use a computer.`,
	features: [
		"Waveform with two handles, plus exact times in the boxes below",
		"Keeps a part, or removes it and closes the gap",
		"Preview of the cut before you save",
		"Optional fade in and fade out in the same step",
		"MP3 at 192 kbps or uncompressed WAV",
		"Also takes the sound out of a video and trims it",
	],
	howToUse: {
		name: "How to trim an audio file",
		steps: [
			{ name: "Open the file", text: "Drop it on the box. The waveform appears once the file is read." },
			{ name: "Mark the part", text: "Drag the handles, or type the times under Start and End." },
			{ name: "Choose what happens to it", text: "Pick Keep selection or Cut it out, and add fades if you want them." },
			{ name: "Listen", text: "Press Hear the result and adjust until the cut sounds right." },
			{ name: "Save", text: "Choose the format, press Trim audio and download the file." },
		],
	},
	faqs: [
		{ question: "How do I remove several parts?", answer: "Cut one, download the result as WAV, open that file and cut the next. Work from the end to the start, so the times you noted stay correct." },
		{ question: "How long can a ringtone be?", answer: "iPhones accept ringtones of up to 30 seconds. Android phones take longer files too." },
		{ question: "Can I trim without losing any quality?", answer: "Save as WAV. The part you keep then has the same samples as the decoded original." },
		{ question: "Why does my file not open?", answer: "The browser has to understand the format. MP3, M4A, WAV, FLAC and OGG work nearly everywhere; WMA does not work in current browsers." },
		{ question: "Can I put the trimmed pieces together again?", answer: "Yes, Audio Joiner takes them in any order and can add a crossfade between them." },
	],
	seoDescription: "Drag two handles over the waveform to keep part of a song or recording, or cut a piece out of the middle. Preview it, add fades, save MP3 or WAV.",
};
