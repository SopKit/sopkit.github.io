import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A noise gate turns the volume down whenever a recording is quieter than a level you set, and lets everything louder through. It quietens fan noise, hiss and room sound between sentences. It does not remove noise underneath a voice, because the gate is open while someone speaks.

## Setting the threshold

Levels are in dBFS: 0 is the loudest a file can hold, and quieter sounds are negative. The threshold belongs between the noise and the quietest speech.

- A quiet room with a close microphone: noise near −60, so −50 is safe.
- A laptop microphone at a desk: noise is often between −45 and −35.
- Speech usually peaks between −20 and −6.

You do not have to guess. Run the gate once. If it never closed, the result tells you how loud the quietest parts are and suggests a value a few decibels above them. In one of our test files the noise peaked at −38 dBFS, so the default of −42 did nothing and the page pointed to a higher threshold.

## The other three fields

Closed reduction is how much quieter the closed parts become. 60 dB is close to silence. If the jump between room sound and nothing is distracting, 10 to 20 dB sounds more natural.

Attack is how quickly the gate opens. Keep it at a few milliseconds, or the first consonant of a word is dulled.

Release sets how slowly it closes again. The level detector falls at the same rate, so a loud sound keeps the gate open longer than a soft one. With the default of 90 ms, about 0.4 seconds pass between a sound at −6 dBFS and the moment the gate starts to close. That keeps word endings alive. For drums, 20 to 40 ms is tighter.

## What we measured

A 10.6-second file with four silent stretches, 5.6 seconds of silence in all, had the gate closed for 45% of the time at the defaults. That is less than the 53% of the file that was silent, and the release explains the difference. The length did not change.

## Gate, silence remover or denoiser?

- The pauses should stay but sound clean: use this gate.
- The pauses should go and the file should get shorter: use Remove Silence.
- The noise can be heard under the voice: you need noise reduction that works by frequency, and this page does not do that.

If words are chopped off at the start or the end, lower the threshold first, then raise the release.`,
	features: [
		"Threshold, reduction, attack and release as plain numbers",
		"Suggests a threshold when the gate never closes",
		"Reports what share of the file was turned down",
		"One gate for all channels, so the stereo image does not jump",
		"Keeps the length, so a voice stays in sync with its video",
		"Reads audio files and video sound, saves WAV or MP3",
	],
	howToUse: {
		name: "How to gate background noise",
		steps: [
			{ name: "Load a recording", text: "Pick the file under Audio or video file." },
			{ name: "Run it once", text: "Keep the default values and press Apply gate. Read the line that says how long the gate was closed." },
			{ name: "Adjust the threshold", text: "If noise remains in the pauses, raise Open threshold by 3 to 5. If words are cut, lower it." },
			{ name: "Soften it", text: "Enter 15 under Closed reduction (dB) if full silence between sentences sounds unnatural." },
		],
	},
	faqs: [
		{ question: "Does a noise gate remove background noise?", answer: "Only in the pauses. While you speak the gate is open, and the noise comes through together with the voice." },
		{ question: "What is a good threshold for a voice?", answer: "Start at −42 dBFS. Go up in steps of 3 until the pauses are quiet, and stop before the soft ends of words disappear." },
		{ question: "Why is the beginning of each word missing?", answer: "The threshold is too high or the attack too long. Lower the threshold by 5 and keep the attack under 5 ms." },
		{ question: "Should I normalise before or after the gate?", answer: "Before, or not at all until you have finished. Changing the volume moves the noise as well, so the threshold has to be set again." },
		{ question: "Can I use it on drums?", answer: "Yes. A high threshold, such as −25 dBFS, with a release of 20 to 40 ms cuts the ringing between hits." },
	],
	seoDescription: "Turn down hiss, hum and room noise in the pauses of a recording. Set threshold, reduction, attack and release, and see how long the gate was closed.",
};
