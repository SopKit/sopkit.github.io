import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Press Left: you should hear one chime, repeated, from the left speaker only. Press Right and two chimes should come from the right. If a sound comes from the wrong side, from both sides or not at all, enter what you heard under What did you hear? and the page names the likely fault.

## Left and right test

The number of chimes tells you the channel even with your eyes closed: one is left, two is right, three is both. That matters when the sides are swapped, because the sound itself says which channel you are hearing.

The two boxes at the top show which side is playing. Their bars measure the finished signal, one channel at a time, just before it leaves the browser. When Left plays, the right bar reads "no signal". So if the bar moves and you hear nothing, the page is doing its part, and the fault is in the volume, the output device, the cable or the speaker.

Sweep left to right moves noise across and back in 10 seconds. It should glide. A jump in the middle, or a sound that stays put, points to a balance setting or a mono output.

## What the answers mean

- Left heard on the right, and right on the left: the headphones are on backwards or two leads are swapped.
- Both buttons heard on both sides: the output is mono. Windows has a Mono audio switch under Settings, Accessibility, Audio. A single Bluetooth speaker also mixes the two channels.
- One button gives nothing: check the balance setting and push the plug fully in, then try other headphones to see whether the fault moves with them.
- A quiet copy on the wrong side: turn off spatial sound or virtual surround.

## Phase test

A speaker pushes air when its cone moves out. If one of a pair is wired with + and − reversed, its cone moves in at that moment and the two partly cancel, mostly in the bass. Under Phase, switch between In phase and Inverted while you sit midway between the speakers. In phase should sound fuller and come from a point in the middle. If Inverted sounds fuller, swap the two wires on one speaker, not on both.

The noise keeps playing while you switch, and only the sign of the right channel turns over. That makes the comparison fair.

## Frequency sweep and single tones

The sweep runs from 20 Hz to 20 kHz in 20 seconds and gives every octave the same time. Halfway through, at 10 seconds, it passes 632 Hz. Press Mark this frequency when the tone first becomes audible, when it fades out, or when something rattles, and the figures stay on the page.

Worked example: the 100 Hz tone played on both channels at the default level reads −26.0 dBFS on each bar. Suppose the sweep is silent on a laptop until you mark 180 Hz. Play 100 Hz and 250 Hz as single tones: if the first is missing and the second is clear, the small speakers cannot reach that low. That is normal for their size and not a defect.

At the top end the limit is often you. The textbook Neuroscience by Purves and colleagues puts the upper limit of an average adult at about 15 to 17 kHz.

## Volume and safety

The tones start at −26 dBFS, and the slider stops at −10 dBFS, well short of full scale. The page cannot see your system volume or amplifier, so turn those down before the first tone. Every start, stop and change fades over 40 milliseconds to avoid clicks.

Do not raise the volume because you cannot hear the lowest or highest part of a sweep. The middle, around 3 kHz, will arrive far louder. If a speaker buzzes or rattles, stop, because you may be pushing it past what it can do.

## Limits

- The test plays two channels. It does not address the separate speakers of a 5.1 or 7.1 system.
- It does not measure loudness or frequency response. That takes a measurement microphone.
- Choosing the output on the page needs Chrome, Edge or another Chromium browser from version 110. In Firefox and Safari, change the output in the system settings.
- A Bluetooth headset in call mode plays mono with a reduced range. Close programs that use its microphone before you test.`,
	features: [
		"Large Left, Both and Right buttons, with the L, B and R keys and Esc to stop",
		"Chimes that identify the channel by count, or a steady tone or pink noise instead",
		"A separate level bar for each channel, measured from the signal the page sends out",
		"Phase check that flips only the right channel while the noise keeps playing",
		"20 Hz to 20 kHz sweep with a live readout and a button to mark frequencies",
		"Eleven single tones from 50 Hz to 17 kHz, plus any frequency you type",
		"A diagnosis for swapped, silent, mono or leaking channels, based on what you heard",
	],
	howToUse: {
		name: "How to test left and right speakers",
		steps: [
			{ name: "Turn the volume down", text: "Set the system volume low, then leave Tone level at −26 dBFS for the first sound." },
			{ name: "Play each side", text: "Press Left, listen, then press Right. Raise the system volume until the chimes are comfortable." },
			{ name: "Enter what you heard", text: "Under What did you hear?, answer for both buttons and read the diagnosis." },
			{ name: "Check the phase", text: "Open the Phase tab, sit midway between the speakers and switch between In phase and Inverted." },
			{ name: "Check the range", text: "Open the Frequency tab, press the Sweep button and use Mark this frequency where the tone appears, fades or buzzes." },
		],
	},
	faqs: [
		{ question: "How do I test if my left and right speakers are swapped?", answer: "Press Left. You should hear a single chime from the left side. If it comes from the right, the sides are swapped: turn the headphones round, or exchange the two speaker leads." },
		{ question: "Why do I hear the left test in both ears?", answer: "The output is being mixed to mono. Turn off Mono audio in the accessibility settings, switch off spatial sound, and check that you are not using a single Bluetooth speaker or a headset in call mode." },
		{ question: "Why is only one side of my headphones working?", answer: "Check the left and right balance in the sound settings and push the plug in until it clicks. If a second pair of headphones works on both sides, the first pair or its cable is faulty." },
		{ question: "Can a frequency sweep damage my speakers?", answer: "At a low volume it is no harder on them than music. Loud low notes can overload small speakers, so keep the volume modest and stop if you hear buzzing or rattling." },
		{ question: "Why can I not hear the 17 kHz tone?", answer: "Many adults cannot, because hearing loses its highest range with age, and many small speakers are weak there too. Try 12 kHz and 15 kHz, and do not turn the volume up to find it." },
		{ question: "Why does choosing an output device ask for my microphone?", answer: "Browsers hide the names of all audio devices, speakers included, until a page has audio permission. The page opens the microphone only to unlock the list, closes it at once and records nothing." },
		{ question: "Does this test surround sound?", answer: "No. It sends two channels, left and right. A surround receiver will play them on the front pair, or spread them if it has an upmix mode turned on." },
	],
	seoDescription: "Speaker test for left, right and both channels, with a phase check, a 20 Hz to 20 kHz sweep and a clear diagnosis for swapped, mono or silent speakers.",
};
