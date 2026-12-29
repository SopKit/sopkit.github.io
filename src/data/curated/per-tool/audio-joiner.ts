import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Merge MP3, WAV, M4A and other sound files into one track. Add them, put them in order with the arrows, choose what happens between them, and save a single MP3 or WAV.

## Between two files

Nothing, straight on places the first sample of the next file right behind the last one of the previous file. Use it for chapters of an audiobook or parts of one recording.

Silence adds a pause of your length. One to two seconds suit a playlist or a set of listening exercises.

Crossfade lets the end of one file sink while the start of the next one rises. Music needs one to eight seconds; two pieces of speech, about 0.05. Each overlap makes the result shorter by its own length. A file of 2 seconds and one of 4 seconds, crossfaded over 0.5 seconds, gave 5.5 seconds, with the second starting at 1.50.

## Files that do not match

The parts can have different formats, sample rates and channel counts. The result takes the highest sample rate among them, and the others are converted with a proper filter. We joined a file with 22,050 Hz, one with 48,000 Hz and one with 44,100 Hz: 1 + 2 + 4 seconds became 7.00 seconds at 48,000 Hz, and the pitch of every part was right.

A mono voice next to stereo music is placed in the middle. It is not made louder or softer. If one speaker is much quieter than the other, normalize the files to the same loudness before you join them here.

## The gap in MP3 files

An MP3 often carries a few hundredths of a second of silence at both ends, left by its encoder. Most browsers remove it when they know its length, but not every file says so. For music that must run on without a break, as on a live album, join WAV or FLAC originals.

## After joining

The result lists where each file starts. Paste those times into a video description or a podcast host as chapter marks, or use them to find a seam and check it.

Everything is held in memory while you work. Two hours of stereo take more than two gigabytes once unpacked, so join long audiobooks in parts on a phone.`,
	features: [
		"Reorder with arrows, remove single files, add more at any time",
		"Straight join, silence of 0.01 to 30 seconds, or crossfade",
		"Mixes formats, sample rates, mono and stereo",
		"Start time of every part in the result",
		"MP3 at 192 kbps or 16-bit WAV",
		"Takes the sound of video files too",
	],
	howToUse: {
		name: "How to join audio files",
		steps: [
			{ name: "Add the files", text: "Drop several at once or add them one after the other." },
			{ name: "Put them in order", text: "They play from top to bottom. Move one with its arrow buttons." },
			{ name: "Choose the transition", text: "Pick Nothing, Silence or Crossfade under Between two files, and enter the seconds." },
			{ name: "Join and save", text: "Press Join audio, check the seams with the player and download the track." },
		],
	},
	faqs: [
		{ question: "How many files can I merge?", answer: "There is no fixed number. The total length decides, because all of it has to fit into memory." },
		{ question: "Will there be a click between the files?", answer: "It can happen when a file ends in the middle of a sound. A crossfade of 0.02 seconds removes it." },
		{ question: "Can I join voice messages from WhatsApp?", answer: "Yes. Export them and add the OPUS or OGG files. Their names contain the date, so the right order is easy to check." },
		{ question: "Can I set a different gap for each pair?", answer: "Not in one go. Join the pairs that share a setting first, then join the results." },
		{ question: "Is the quality of the MP3 parts kept?", answer: "Saving as MP3 encodes them once more, at a rate where the difference is hard to hear. WAV avoids that step." },
	],
	seoDescription: "Merge MP3, WAV, M4A and other audio files into one track. Set the order, add silence or a crossfade, and get the start time of every part.",
};
