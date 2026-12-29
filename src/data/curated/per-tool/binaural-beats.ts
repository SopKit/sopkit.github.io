import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This page plays one tone in your left ear and a slightly higher one in your right ear, so that you hear a slow pulse that neither tone contains. You choose both numbers: Tone is what the left ear gets, and Beat is how much higher the right ear is.

With Tone at 200 and Beat at 10, the left ear gets 200 Hz and the right ear 210 Hz. The pulse you hear comes ten times a second. We checked the two outputs separately and found 200 Hz on one side and 210 on the other, with nothing mixed between them.

## Why you need headphones

The pulse arises in your hearing, where the signals of both ears meet. If you play the page over a speaker, the two tones mix in the air first. You still hear a throb, and even a stronger one, but that is an ordinary beat, the same as two guitar strings that are nearly in tune. Bluetooth earphones are fine as long as both are in and the phone is not set to mono sound.

To test your headphones, take one side off. The pulse should disappear at once and leave a steady tone.

## Which settings give a clear beat

- The beat is audible up to about 30 Hz. Above that, most people hear two separate tones.
- It needs tones below about 1,000 Hz and is easiest to hear around 400 Hz.
- A slow beat of 2 to 6 Hz is the easiest to notice the first time.

Not everyone hears it equally well. If you hear nothing, try Tone 400 and Beat 4 at a low volume in a quiet room.

## What it does not do

You will see claims that a beat of 10 Hz relaxes you, that 40 Hz sharpens the mind, or that a certain number helps you sleep. The idea behind them is that brain waves fall into step with the beat. A review published in PLOS ONE in 2023 looked at 14 studies of exactly that question. Five supported it, eight contradicted it and one was mixed.

So treat this as a sound to explore, not as a treatment. It does not replace care for sleep, anxiety, pain or attention problems. If you like the sound while you read or work, that is reason enough to use it. If you have epilepsy, or get a headache or feel unwell while listening, ask a doctor before you go on.

## Volume and time

A pure tone seems quieter than music at the same level, so it is easy to set it too loud, and people tend to listen for a long time. Start at the 30% this page opens with and turn the system volume down too. Stop after ends the sound after 15 minutes to 2 hours with a slow fade.

## Taking it with you

Save WAV writes a stereo file of 1, 5 or 10 minutes. Both tones complete a whole number of waves in it, so a player set to repeat goes round without a click. One minute is 10.6 MB. Do not turn it into a mono file. A low-bitrate MP3 may also mix the two sides, and then the effect is gone.`,
	features: [
		"Left tone from 60 to 1,000 Hz and a beat from 0.5 to 40 Hz",
		"Shows the exact frequency each ear receives",
		"Both numbers can be changed while it plays, without a click",
		"Timer from 15 minutes to 2 hours",
		"Stereo WAV files that repeat without a gap",
		"Two sine tones only, no music or hidden sounds",
	],
	howToUse: {
		name: "How to listen to a binaural beat",
		steps: [
			{ name: "Put on stereo headphones", text: "Set a low system volume first. The order of the ears does not matter." },
			{ name: "Set the numbers", text: "Type or slide Tone (Hz) and Beat (Hz). The two boxes at the top show what each ear will get." },
			{ name: "Press Play", text: "Raise Volume only until you hear both tones clearly." },
			{ name: "Set a limit", text: "Choose a time under Stop after if you might fall asleep with headphones on." },
		],
	},
	faqs: [
		{ question: "Do binaural beats work for sleep or focus?", answer: "There is no solid proof. Studies disagree about whether brain waves follow the beat at all, and this page makes no health claim." },
		{ question: "Can I use a speaker?", answer: "Not for a binaural beat. Both tones reach both ears, so you hear a normal beat in the air instead." },
		{ question: "What is the difference from an isochronic tone?", answer: "An isochronic tone is one tone switched on and off, so the pulse is really in the sound and works on a speaker. Here each ear gets a steady tone." },
		{ question: "Why do I hear two tones and no pulse?", answer: "The difference is probably too large. Set Beat below 30 Hz, and try 4 first." },
		{ question: "Which frequency should I choose?", answer: "The one you find pleasant. Around 400 Hz the beat is clearest, while 100 to 200 Hz is softer to listen to for long." },
		{ question: "Is it safe?", answer: "At a low volume it is a sound like any other. Stop if it bothers you, do not use it while driving, and ask a doctor first if you have had seizures." },
	],
	seoDescription: "Play two tones a few hertz apart, one in each ear, and hear a binaural beat. Set tone, beat and timer. Needs stereo headphones; no health claims.",
};
