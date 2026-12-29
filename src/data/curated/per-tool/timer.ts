import type { ManualToolContent } from "../../tool-manual-content";

// Written from CountdownTimer.tsx and lib/datetime/clock.ts. Checked in tests/unit/timer.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Set hours, minutes and seconds, or press a ready-made length such as 10, and this timer counts down and rings when the time is up. The time left also stands in the browser tab, so you can work in another tab and still see it.

## Try the alarm first

A timer you cannot hear is worse than none. Press Test before you start: it plays the chosen sound at the chosen volume. If nothing comes out, turn up the device and check that the tab is not muted. There are three sounds, Beep, Bell and Digital clock, and the alarm rings for 10 seconds, 1 minute or 5 minutes unless you press Stop the alarm sooner.

## It does not run slow in the background

Browsers let hidden tabs run less often to save power. This timer does not count ticks. It writes down the moment it has to end and compares that with your device's clock, so the time left is always worked out afresh. In our test we started 10 minutes, let the clock of a sleeping page jump 8 minutes ahead, and it showed 1:59 when it woke.

A reload does not lose it either. The end time stays with the tab, and the page picks the countdown up again. Closing the tab ends it.

## When it cannot ring

- A computer or phone that is asleep plays nothing. The alarm goes off when it wakes, and the page tells you at what time the timer ended.
- After a reload some browsers keep a page silent until you click on it. A button then offers to turn the sound on.
- Keep the screen on is switched on from the start and stops the display from sleeping while the timer runs, in browsers that allow it. It uses more battery.

For medicine, or anything you must not miss, use the alarm of your phone as well.

## Changing your mind

Pause holds the time and Resume goes on from there. The +1 minute button adds a minute, also after the timer has ended, which is useful when the pasta is not ready. Reset goes back to the length you set.

The longest timer is 99 hours, 59 minutes and 59 seconds. You can also type 90 in Minutes and leave Hours at 0; it is read as an hour and a half.`,
	features: [
		"Hours, minutes and seconds, or one press for 1 to 60 minutes",
		"Three alarm sounds with a Test button and a volume slider",
		"Time left shown in the tab title",
		"Survives a reload and a background tab",
		"One more minute at any time, also after it has rung",
		"Can keep the screen awake while it runs",
	],
	howToUse: {
		name: "How to set the timer",
		steps: [
			{ name: "Choose a length", text: "Fill in Hours, Minutes and Seconds, or press a number under Start at once to begin straight away." },
			{ name: "Check the sound", text: "Pick a Sound, press Test and move the volume until you can hear it from where you will be." },
			{ name: "Start", text: "Press Start. You may switch to another tab; the title keeps counting." },
			{ name: "Stop the alarm", text: "When it rings, press Stop the alarm, or +1 minute if you need a little longer." },
		],
	},
	faqs: [
		{ question: "Will the alarm sound if I am in another tab?", answer: "Yes, as long as the browser is open, the tab is not muted and the device is awake." },
		{ question: "Does it work when my phone is locked?", answer: "Do not count on it. Phones stop web pages when the screen locks. Leave Keep the screen on switched on, or use the clock app." },
		{ question: "Why did it ring late?", answer: "The device was most likely asleep at zero. The page then shows the time at which the timer really ended." },
		{ question: "Can I run two timers at once?", answer: "Yes, open the page in a second tab. Each tab keeps its own countdown." },
		{ question: "Is my last setting remembered?", answer: "The length, sound and volume are saved in this browser for your next visit." },
	],
	seoDescription: "Set a timer in hours, minutes and seconds with an alarm you can test first. Shows in the tab title and stays right in the background, but cannot wake a phone.",
};
