import type { ManualToolContent } from "../../tool-manual-content";

// Written from Stopwatch.tsx and lib/datetime/clock.ts. Checked in tests/unit/stopwatch.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Press Start and the stopwatch runs in hundredths of a second; press Lap to note a split without stopping it. Every lap goes into a table with its own time and the total so far, and the fastest and slowest are marked.

## Keys are quicker than a mouse

Click any button once, then use the keyboard: Space starts and stops, L records a lap and R resets. Reset works only while the watch is stopped, so one wrong key cannot wipe a run.

## Reading the lap table

Say you press Lap at 01:02.40, 02:07.50 and 03:09.40. The table shows:

- Lap 1: 01:02.40
- Lap 2: 01:05.10, the slowest
- Lap 3: 01:01.90, the fastest

The lap time is the part since the previous press. The total is the time since you began. The newest lap is on top, and the marks appear once there are two laps to compare.

## How exact is it?

The figure comes from your device's clock, not from counting screen updates, so it stays right in a hidden tab and after hours of running. In a check that included a reload of the page, 6.831 seconds passed and the watch showed 00:06.83.

Your finger is the weak part. People need a fifth of a second or so to react, and a different amount each time, so two people timing one race will rarely agree to the hundredth. For a swim or a sprint, treat the last digit as decoration.

If someone changes the clock of the device during a run, the result changes with it.

## Keeping the result

Copy puts all laps on the clipboard and CSV saves them as a file for a spreadsheet. The run itself belongs to the tab: reload the page and it goes on, close the tab and it is gone.`,
	features: [
		"Start, stop and laps from the keyboard: Space, L and R",
		"Lap time and running total side by side, fastest and slowest marked",
		"Keeps running through a page reload",
		"Running time in the browser tab title",
		"Laps as text or as a CSV file",
	],
	howToUse: {
		name: "How to time laps",
		steps: [
			{ name: "Start", text: "Press Start, or Space after you have clicked a button on the page." },
			{ name: "Record splits", text: "Press Lap or L each time someone passes. The watch keeps running." },
			{ name: "Stop", text: "Press Stop. Continue goes on from the same time if you stopped too early." },
			{ name: "Save the laps", text: "Use Copy or CSV above the table, then Reset for the next run." },
		],
	},
	faqs: [
		{ question: "What is the difference between a lap and the total?", answer: "The lap column is the time since the last press of Lap. The total is the time since Start." },
		{ question: "Does it keep going if I look at another tab?", answer: "Yes. The time is read from the clock again when you come back, so nothing is lost." },
		{ question: "Can it show thousandths of a second?", answer: "No, it stops at hundredths. A button pressed by hand is not exact enough for more." },
		{ question: "Why is Reset greyed out?", answer: "The watch is running. Press Stop first." },
		{ question: "How long can it run?", answer: "For days if the tab stays open. After an hour the display adds the hours in front." },
	],
	seoDescription: "Online stopwatch with laps, keyboard keys and hundredths of a second. Marks the fastest and slowest lap, survives a reload and saves laps as CSV.",
};
