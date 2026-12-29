import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Press Start recording, allow the microphone, and talk. Stop ends the take, and you can save it as MP3, WAV or the file the browser recorded, which is WebM in Chrome and Firefox and M4A in Safari.

There is no fixed time limit. The clock shows how long you have been recording, and the bar under it moves with your voice. If nothing is heard for three seconds you get a hint, so a muted microphone is noticed at once and not after the interview.

## Pausing and doing another take

Pause stops the clock, and Resume adds to the same recording. Stop closes it and puts it in the list under Your recordings, newest first. You can start the next one straight away and compare them there. The list lives only in this tab: closing the page deletes it, and the browser asks before you leave with a take that you have not saved.

## Voice clean-up, on or off

With the switch on, the browser reduces background noise, removes echo from the speakers and evens out the volume. That helps with calls, notes and dictation.

Turn it off for an instrument, singing or any sound that is not speech. Noise reduction treats a held note as noise and fades it, and automatic volume flattens the difference between quiet and loud. With the switch off you also get two channels, if your microphone has two.

## Which file to save

- MP3 opens on nearly everything. It is saved at 128 kbps, about 1 MB a minute.
- WAV is the one for editing, at roughly 5.8 MB a minute for one channel at 48,000 Hz.
- WebM or M4A is the recording as it came, with no second compression. Some older players do not open WebM.

To check the chain we fed the recorder a steady 600 Hz tone in place of a microphone, with one pause in the middle. The 6.06-second take came out at 600.00 Hz in all three formats, without a gap at the pause.

## If the microphone does not start

- Another app, often a video call, may be holding it. Close that app and press the button again.
- If you once chose Block, the browser does not ask again. Open the site settings next to the address and allow the microphone.
- With a headset, plug it in before you press Start recording, so that the browser picks it as the input.

## Long recordings on a phone

The page keeps the screen on while it records, because a phone can cut the microphone when the screen locks or another app comes to the front. For a lecture or an interview that you cannot repeat, make a short test first, and save the take before you do anything else.`,
	features: [
		"No fixed length limit, with a running clock and an input level bar",
		"Pause and resume inside one recording",
		"Saves MP3, WAV or the unconverted browser recording",
		"A switch for noise reduction, echo removal and automatic volume",
		"Warns when no sound arrives and before you leave with unsaved takes",
		"Several takes side by side, each with its own player",
	],
	howToUse: {
		name: "How to record your voice online",
		steps: [
			{ name: "Set up", text: "Leave Voice clean-up on for speech, or switch it off for music." },
			{ name: "Record", text: "Press Start recording and allow the microphone when the browser asks. Use Pause and Resume as needed." },
			{ name: "Stop and listen", text: "Press Stop, then play the take under Your recordings." },
			{ name: "Save", text: "Choose Save MP3, Save WAV or the button for the original recording." },
		],
	},
	faqs: [
		{ question: "How long can I record?", answer: "The page sets no limit. The recording is kept in memory in a compressed form, around 1 MB a minute, so an hour is realistic on a normal computer." },
		{ question: "Is my recording sent to a server?", answer: "No. The microphone goes to the browser, and the recording stays in the open tab until you save or delete it." },
		{ question: "Can I record the sound of my computer or a call?", answer: "No, only a microphone or another input device. Other people in a call are heard only if they come through your speakers." },
		{ question: "Why does music sound thin or fade away?", answer: "Voice clean-up is on. Switch it off and record again; a finished recording cannot be repaired that way." },
		{ question: "Can I get a recording back after closing the tab?", answer: "No. Nothing is stored once the page is closed, so save each take that you want to keep." },
		{ question: "Which format should I send to someone?", answer: "MP3, since phones, computers and chat apps all play it." },
	],
	seoDescription: "Record your voice in the browser with pause and resume and no time limit, then save it as MP3, WAV or the original file. Nothing is uploaded.",
};
