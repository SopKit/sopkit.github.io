import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Record a browser tab, a window or the whole screen as a video, with your voice and the sound of the computer if you like. Press Start recording, choose what to share, and press Stop when you are done. There is no time limit, no watermark and nothing to install.

## What to share

The browser opens its own dialog, and the page never sees more than what you pick there.

- A tab: the best choice for a web page or a slide deck. The address bar and other tabs stay out of the picture
- A window: one program. Menus that open outside the window may be missing
- The whole screen: when you move between programs. Close chats and mail first, since every notification is recorded

## Getting the sound

This is where most recordings go wrong. Two sources are separate:

Computer sound depends on the browser. Chrome and Edge record the sound of a tab on every system, and the sound of the whole computer only on Windows and ChromeOS. In the dialog there is a second switch for it, which has to be on. Firefox and Safari do not pass on computer sound.

Microphone records your voice, with any browser. When both are on, they are mixed into one track. Wear headphones then, or the microphone picks up the computer sound a second time as an echo.

If no sound arrives with your choice, the page says so right after the start. Make a test of ten seconds before an important recording.

## File size

Screen content is easy to compress. In a short test, four seconds of 1280 × 720 pixels made 235 KB, which would be about 3.5 MB per minute. A video or a game on the screen needs far more. The page shows the size while it runs.

The recording is held in the memory of the tab. For more than an hour, or on a computer with little memory, stop now and then and start a new clip. All clips stay in the list until you leave the page.

## WebM or MP4

WebM works in every browser and on YouTube. PowerPoint, iMovie and older editors want MP4, so choose that under Format if your browser offers it.

## On a phone

Android browsers do not let pages record the screen, and Safari on the iPhone does so only from iOS 27. The recorder built into the phone, in the quick settings or the Control Centre, does the job there.`,
	features: [
		"Tab, window or whole screen",
		"Computer sound and microphone mixed into one track",
		"Pause and continue without a new file",
		"Up to 60 frames per second",
		"Several clips in one session, each with its own download",
		"Warns before you close the tab with an unsaved clip",
	],
	howToUse: {
		name: "How to record your screen",
		steps: [
			{ name: "Set the sound", text: "Switch on Computer sound, Microphone or both." },
			{ name: "Start", text: "Press Start recording and pick a tab, a window or the screen in the dialog. Turn on its sound switch if there is one." },
			{ name: "Record", text: "Work as usual. Use Pause for a break." },
			{ name: "Stop", text: "Press Stop here, or Stop sharing in the bar of the browser." },
			{ name: "Save", text: "Watch the clip and press Download. It is gone when the tab is closed." },
		],
	},
	faqs: [
		{ question: "Why is there no sound in my recording?", answer: "Usually the sound switch in the dialog was off, or a window was chosen instead of a tab. On a Mac, share the tab that plays the sound." },
		{ question: "Can I record a Zoom or Teams call?", answer: "Yes, as a window or as a tab when the call runs in the browser. Ask everybody first; in many countries recording without consent is not allowed." },
		{ question: "Why is Netflix black in the recording?", answer: "Protected films are blocked by the browser and the system. No screen recorder on a normal computer can change that." },
		{ question: "Can I show my face in a corner?", answer: "Not in one step. Open your camera app in a small window and record the whole screen." },
		{ question: "Does the recording go on when I switch to another window?", answer: "Yes. It runs until you stop it, even if this tab is in the background." },
	],
	seoDescription: "Record a tab, a window or your whole screen with microphone and computer sound. No time limit, no watermark, and the video stays on your device.",
};
