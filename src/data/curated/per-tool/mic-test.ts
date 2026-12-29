import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Press Start mic test, choose Allow, and speak: if the page says Hearing you, your microphone works and the browser receives it at a usable level. If it says Very quiet, Clipping or Silent, the line under it tells you what to change. When the microphone does not open at all, you get the reason the browser gave and the steps for that reason.

## What the four verdicts mean

The verdict comes from the loudest sample of the last three seconds, so it does not jump about between words. Levels are in dBFS, where 0 is the loudest value a digital signal can hold and everything else is negative.

- Hearing you: peaks at −30 dBFS or higher, with no clipping.
- Very quiet: peaks between −60 and −30 dBFS. Something arrives, but it may be only room noise or a voice too far away.
- Silent: peaks under −60 dBFS. If every sample is exactly zero, the title changes to No signal at all, which usually means a mute switch, a mute key or the wrong input.
- Clipping: three or more samples in a row at the digital maximum. The tops of the wave are cut off, and no later volume change repairs that.

The −30 and −60 limits are our own choice for speech, not a published standard.

## Reading the meter

The bar shows RMS, which follows how loud the sound seems. The thin line shows the peak, which decides whether you clip. A voice has peaks well above its RMS, so watch the line when you set the input volume. For normal speech, aim for a line that lands between −20 and −6 and never touches 0.

RMS is the plain mathematical value here, so a full-scale sine wave reads −3 dBFS. Some audio programs add 3 dB to their RMS meter and will show a slightly higher number for the same sound.

## Worked example

We fed the page a 440 Hz sine wave made at exactly −12 dBFS, with all browser processing off. It showed Peak −12.0 dBFS, RMS −15.0 dBFS and Hearing you. The same wave at −45 dBFS gave Peak −45.0 dBFS and Very quiet. A version pushed 6 dB past full scale gave Peak 0.0 dBFS, Clipping: Yes and the clipping verdict.

## Echo cancellation, noise suppression and auto gain

Browsers can process a microphone before any page hears it, and call sites normally leave this on. Each switch here closes the microphone and opens it again with the new request. The word after "Applied" is read back from the browser, because a browser may ignore what a page asks for.

To hear the difference, record a clip with the switches on, turn them off and record the same sentence. The last three clips stay on the page, each labelled with the processing that was active. For music or a studio microphone, off is usually the better choice. For a call on laptop speakers, keep echo cancellation on.

With all three off, the page also asks for stereo. If your input has two channels it then shows a level for each, and warns you when only one side carries sound. That happens when a single microphone is plugged into one side of a stereo interface.

## Why a Bluetooth headset sounds dull here

Classic Bluetooth has one mode for stereo music and another for calls. Opening the headset microphone switches it to the call mode, which Microsoft documents as mono at 8 or 16 kHz. The headset is not broken. For better sound, choose the laptop or a USB microphone as the input and keep the headset for listening.

## Limits

- The page measures the signal after the system volume and the browser. It cannot tell you how loud a sound is in the room.
- It does not grade tone quality. Play a clip back and judge that by ear, with headphones on so the microphone does not pick up the playback.
- A good result here and silence in Zoom, Teams or Discord means the microphone is fine. Check which input that app has selected and whether you are muted there.
- Some browsers leave out the sample rate or other track details. The page then says Not reported instead of guessing.`,
	features: [
		"One verdict from measured levels: hearing you, very quiet, clipping or silent",
		"Live RMS and peak meter in dBFS, plus a waveform of the last six seconds",
		"Input list with device names that updates when you plug in or remove a microphone",
		"Echo cancellation, noise suppression and auto gain switches that reopen the microphone and show what the browser applied",
		"Sample rate and channel count as reported by the browser, with separate left and right levels for stereo inputs",
		"Recorder for clips of up to 10 seconds; the last three stay for comparison and can be saved",
		"Separate instructions for a blocked permission, a missing microphone, a busy device and an insecure page",
	],
	howToUse: {
		name: "How to test your microphone online",
		steps: [
			{ name: "Start the test", text: "Press Start mic test and choose Allow when the browser asks for the microphone." },
			{ name: "Speak normally", text: "Say a few sentences at the distance and volume you use on calls, then read the verdict under the button." },
			{ name: "Pick the right input", text: "Under Input device, open the Microphone list and choose another entry if the wrong one is in use." },
			{ name: "Adjust the level", text: "Change the input volume in your system until the thin peak line lands between −20 and −6 while you talk." },
			{ name: "Listen to yourself", text: "Press Record a clip, talk, press Stop recording and play the clip. Change a Browser processing switch and record again to compare." },
		],
	},
	faqs: [
		{ question: "How do I know if my mic is working?", answer: "Start the test and speak. If the bar moves with your voice and the verdict reads Hearing you, the microphone, the system and the browser permission all work." },
		{ question: "Why does the page say my microphone is blocked?", answer: "Permission was refused for this site, or the system does not let the browser use the microphone. Allow it in the site permissions next to the address bar. On Windows, also turn on Let desktop apps access your microphone; on a Mac, turn on the browser under Privacy & Security, Microphone." },
		{ question: "Why is my microphone so quiet?", answer: "Common causes are a low input volume in the system, too much distance, or a different microphone being picked up, such as the webcam. Choose the right input in the list, then raise its volume until peaks pass −20 dBFS." },
		{ question: "Is my voice uploaded or stored?", answer: "No. The level, the waveform and the clips are made in your browser and are not sent anywhere. Clips disappear when you close the page, unless you save them." },
		{ question: "My mic works here but not in Zoom, Teams or Discord. Why?", answer: "The microphone itself is fine. Open the audio settings of that app, select the same input name you see here, and check the mute button. Close this test first, because some systems let only one program use a microphone." },
		{ question: "What does \"The microphone could not be opened\" mean?", answer: "The browser reported NotReadableError: you gave permission, but the system could not start the device. Close other programs that use the microphone, reconnect it and press Try again." },
		{ question: "Does the mic test work on a phone?", answer: "Yes, in a current mobile browser over https. Browsers built into chat apps often offer no microphone access; if you see that message, open the page in Chrome or Safari." },
	],
	seoDescription: "Free mic test: speak and see at once whether your microphone is heard, too quiet, clipping or silent. Check devices, compare settings and play back a clip.",
};
