import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Remove Silence finds the pauses in a recording and shortens them. A lecture, an interview or a voice note gets shorter without the talking getting faster. You decide how quiet counts as silence, how long a pause must be before it is cut, and how much of it stays.

## An example with four pauses

Our test file was 10.6 seconds long and had silences of 1, 3, 0.1 and 1.5 seconds. With the default values:

- The three long pauses were cut to 0.2 seconds each.
- The 0.1-second gap stayed, because it is shorter than half a second.
- The result was 5.50 seconds long, so 5.10 seconds went.

Why 5.10 and not 4.90? A pause at the very beginning or end of a file has speech on one side only, so it keeps half of the 0.2 seconds.

## Finding the right threshold

Real silence is never empty. A room has noise, and the threshold must sit above it. If no pause is found, the message tells you how loud the quietest parts are and which value to try. A file of ours with noise at −38 dBFS was refused at the default of −45. At −35 it went from 9.00 to 4.40 seconds.

Set too high, the threshold eats soft word endings such as f, s and h. Those sounds are much quieter than vowels. Go up in steps of 2 or 3 and listen to a few cuts.

## Keep the speech natural

Listeners need small pauses to follow. The default leaves 0.2 seconds at each cut, about the length of a short breath. For a podcast or a course, 0.3 to 0.5 is more relaxed. With 0, the words run into each other. That is useful for joining samples and tiring for speech.

Each cut is blended over 5 milliseconds, so there is no click even when the pause has some noise in it.

## Things to know before you start

- The file gets shorter, so it will no longer match a video or a set of subtitles.
- Music with quiet passages is a poor candidate, as soft notes count as silence.
- A loud cough or a chair in the middle of a pause splits it into two. Each half must then be long enough by itself.
- A click every few seconds can hide every pause. Lower the shortest pause in that case.

To make the pauses quiet but keep their length, use Audio Noise Gate.`,
	features: [
		"Shortens every pause above a length you choose",
		"Leaves a set amount of pause at each cut",
		"Suggests a threshold for recordings with background noise",
		"Counts the pauses and shows how many seconds were removed",
		"Trims silence at the start and the end as well",
		"Blends each cut over 5 milliseconds to prevent clicks",
	],
	howToUse: {
		name: "How to remove silence from audio",
		steps: [
			{ name: "Choose the recording", text: "Drop it under Audio or video file. The sound of a video works too." },
			{ name: "Try the defaults", text: "Press Remove silence with −45 dBFS, 0.5 and 0.2 seconds." },
			{ name: "Correct the threshold", text: "If a message says no pause was found, enter the Silence threshold it suggests." },
			{ name: "Set the pace", text: "Raise Pause to leave at each cut if the speech feels rushed, then download the file." },
		],
	},
	faqs: [
		{ question: "How much shorter will my recording be?", answer: "That depends on the speaker. The result shows the old length, the new length and the number of pauses, so one run tells you." },
		{ question: "Why were my pauses not removed?", answer: "The background noise is louder than the threshold. Raise it to a few decibels above the noise, for example from −45 to −38." },
		{ question: "Does it cut breaths?", answer: "Only breaths quieter than the threshold inside a long enough pause. Loud breaths count as sound and stay." },
		{ question: "Will it take out filler words such as um?", answer: "No. It measures loudness only and does not recognise words." },
		{ question: "Can I cut the silence in a video and keep the picture?", answer: "No, you get an audio file. Cutting the picture at the same places needs a video editor." },
		{ question: "What do I enter to get rid of every gap?", answer: "Set the shortest pause to 0.05 and the pause to leave to 0. In our test this brought the 10.6-second file down to exactly 5.00 seconds." },
	],
	seoDescription: "Cut long pauses out of lectures, interviews and voice notes. Choose what counts as silence and how much pause to keep, then save as WAV or MP3.",
};
