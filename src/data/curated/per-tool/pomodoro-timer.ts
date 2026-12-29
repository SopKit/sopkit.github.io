import type { ManualToolContent } from "../../tool-manual-content";

// Written from PomodoroTimer.tsx and lib/utilities/pomodoro.ts. Checked in tests/unit/pomodoro-timer.test.ts.
export const content: ManualToolContent = {
	whatItIs: `A Pomodoro timer splits work into short stretches with a break after each: 25 minutes of focus, 5 minutes off, and a longer break of 15 minutes after every fourth stretch. This one runs that cycle, and you can change every length. The method comes from Francesco Cirillo, who began it in the late 1980s with a kitchen timer shaped like a tomato, "pomodoro" in Italian.

## What a morning looks like

Start at 09:00 and take every break. Focus ends at 09:25, the break at 09:30. The fourth focus session runs from 10:30 to 10:55, and the long break ends at 11:10. That is 100 minutes of focus in 2 hours and 10 minutes, and the Today panel adds it up as each session finishes.

## Before the first session

Press Test the beep. It plays the three short tones you will hear at the end of a phase. Browsers allow sound only after you have clicked something on the page, so this press also clears that hurdle. You can add a desktop notification, which the browser will ask you to permit.

## Switching tabs, reloading, sleeping

The timer knows the clock time at which the phase ends and compares it with your device's clock, so a tab that was slowed down catches up at once. The countdown stands in the tab title. A reload brings a running session back.

If the computer was asleep, sessions that ended in the meantime are counted when it wakes, and with Start next phase automatically the timer moves on to the phase that should be running by then.

## When the plan breaks

- Pause keeps the time that is left.
- Reset starts the same phase again.
- Skip goes to the next phase. A skipped focus session does not count, and a short break follows.

A new length applies at once if the timer is idle. A phase that has begun keeps the length it started with.

## Your numbers

Settings and the totals for today are stored in this browser, and the running session in the tab. The totals start again each day, and there is no history of earlier days. If you want one, note the figure in the evening.`,
	features: [
		"Focus, short break and long break with lengths you can change",
		"Long break after any number of sessions from 1 to 12",
		"Beep you can test first, and optional desktop notifications",
		"Running session survives a page reload",
		"Focus minutes and finished sessions for today",
		"Space bar to start and pause",
	],
	howToUse: {
		name: "How to use the Pomodoro timer",
		steps: [
			{ name: "Check the lengths", text: "In Settings, keep 25, 5 and 15 minutes with a long break every 4 sessions, or type your own." },
			{ name: "Test the alert", text: "Press Test the beep, and switch on Desktop notification if you work in other programs." },
			{ name: "Focus", text: "Press Start and work on one thing until the timer ends." },
			{ name: "Take the break", text: "Press Start again for the break, or switch on Start next phase automatically and leave it running." },
		],
	},
	faqs: [
		{ question: "Why 25 minutes?", answer: "It is the length Cirillo settled on: long enough to get something done, short enough to begin without dread. If 50 minutes with a break of 10 suits you better, type those." },
		{ question: "Does a skipped session count?", answer: "No. Only focus sessions that run to zero are added to the totals." },
		{ question: "I heard no beep. What went wrong?", answer: "Look whether Beep when a phase ends is on and the tab is not muted, then press Test the beep. A sleeping device beeps when it wakes." },
		{ question: "Do I need to keep the page in front?", answer: "No, but keep the tab open. The time left stays visible in its title." },
		{ question: "Can I see last week's sessions?", answer: "No, only today's totals are kept." },
	],
	seoDescription: "Pomodoro timer with 25 minute focus sessions, short and long breaks you can change, a beep you can test, and today's focus minutes. Survives a reload.",
};
