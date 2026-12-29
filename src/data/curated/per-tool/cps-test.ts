import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A CPS test counts how many times you click in a fixed time and divides by the seconds: 31 clicks in 5 seconds is 6.20 clicks per second. Pick a length from 1 to 100 seconds, click or tap the pad, and the clock starts on your first click. The Spacebar mode does the same for the space key.

## How the score is worked out

CPS is the number of counted clicks divided by the length of the test. It is always the full length, even if you stop early, so pausing halfway through lowers the score.

- Your first click starts the clock and counts as click number 1.
- A click counts when your finger goes down, not when it comes up.
- A click at or after the end is not counted. The result tells you how many arrived too late.
- Each click is placed by the timestamp the browser attaches to it. A slow screen update can delay the number you see, but it does not change the score.

Those timestamps are rounded: to about 0.1 ms in Chrome and 1 ms in Firefox and Safari by default. That is far smaller than the gap between two clicks.

## A run, number by number

This is a real result from the page, made by a script that clicked about every 160 ms on the 5-second setting and kept clicking after the end.

- 31 clicks counted, so 31 ÷ 5 = 6.20 CPS.
- The bars read 7, 6, 6, 6 and 6, which add up to 31.
- Peak one-second CPS was 7.
- The average gap between clicks was 163 ms, with a shortest of 157 ms and a longest of 176 ms.
- The gaps spread ±7 ms around that average, or 4%.
- 13 more clicks landed after time was up. They were left out and did not start a new run.

A machine keeps a rhythm that even. Expect your own spread to be larger.

## Average, peak and consistency

The average hides how a run went. Two people can both score 6 CPS when one clicks evenly and the other starts at 9 and fades to 4. The bar for each second shows that fade.

Peak one-second CPS is the most clicks found inside any stretch of one second. The stretch can start halfway through a second, so the peak can be higher than the tallest bar.

Consistency is the standard deviation of the time between clicks. If the average gap is 160 ms and the spread is ±40 ms, your clicks are uneven. At ±10 ms you are close to a steady beat.

## Which length to choose

- 1 second measures a burst. One click more or less moves the score by a full CPS, so repeat it several times.
- 5 and 10 seconds are long enough to smooth out a lucky start.
- 30, 60 and 100 seconds show how much you slow down. The 60-second score multiplied by 60 is simply the click count, which is your clicks per minute.

Compare scores only at the same length and with the same device. Best scores are stored for each length, with clicking and the spacebar kept apart.

## Spacebar mode

Press the space key to start. Holding it down counts once, because the repeats your keyboard sends while a key is held are ignored. The page does not scroll while this mode is on. If another control has the keyboard focus, such as a button further down, Space works that control instead. Phones without a physical keyboard cannot use this mode.

## Why the pad locks after a run

When time is up you are probably still clicking. The pad stays locked until 1.5 seconds have passed since your last click, so the result stays on screen and the next run starts only when you mean it to.

## Common mistakes and limits

- The left mouse button, a pen or a finger counts. Right and middle clicks do not.
- Tapping with several fingers counts every finger, so phone scores and mouse scores are not comparable.
- A worn mouse switch can send two clicks for one press and raise your score. If a gap of a few milliseconds appears as your shortest gap, check the button with a mouse test.
- Switching to another tab or window during a run cancels it, and nothing is saved.
- The page cannot tell a person from an auto clicker, so a score is only as honest as the person who shares it.

There is no "average human" figure here, because we did not find one with a clear source. Your own earlier score at the same length is the better comparison.`,
	features: [
		"Six test lengths: 1, 5, 10, 30, 60 and 100 seconds",
		"Separate modes for clicking or tapping and for the spacebar",
		"Clock starts on your first click and uses the browser's event timestamps",
		"Average CPS, peak one-second CPS and a bar for every second",
		"Consistency score from the spread of the gaps between clicks",
		"Pad stays locked for 1.5 seconds after your last click, so a run never restarts by accident",
		"Best score for each mode and length saved in this browser only",
	],
	howToUse: {
		name: "How to test your clicks per second",
		steps: [
			{ name: "Choose what to count", text: "Pick Click or tap for a mouse, trackpad or touch screen, or Spacebar for the space key." },
			{ name: "Choose the test length", text: "Under Test length in seconds, pick 1, 5, 10, 30, 60 or 100." },
			{ name: "Start clicking", text: "Click the large pad, or press the spacebar. The first click starts the clock and is counted." },
			{ name: "Stop when time is up", text: "The pad says Time is up and locks. It opens again 1.5 seconds after your last click." },
			{ name: "Read the result", text: "Check the average CPS, Peak one-second CPS, the consistency line and the bar for each second." },
		],
	},
	faqs: [
		{ question: "How is CPS calculated?", answer: "Counted clicks divided by the test length in seconds. 31 clicks in a 5-second test is 31 ÷ 5 = 6.20 CPS. The first click is counted and starts the clock." },
		{ question: "What does CPS mean?", answer: "CPS stands for clicks per second. In Spacebar mode it is presses of the space key per second." },
		{ question: "Which test length should I use?", answer: "Use 5 or 10 seconds for a score you can compare from day to day. One second measures only a short burst, and 60 or 100 seconds shows how quickly you tire." },
		{ question: "Does holding down the spacebar count as many presses?", answer: "No. Holding the key counts once. You must release it and press again for the next count." },
		{ question: "Can I take the CPS test on a phone?", answer: "Yes. Choose Click or tap and tap the pad. Every finger that touches the pad counts, so do not compare a two-thumb score with a mouse score." },
		{ question: "Why did my last clicks not count?", answer: "They landed after the time was up. The end is fixed at your first click plus the test length, and the result says how many clicks came too late." },
		{ question: "Where are my best scores stored?", answer: "In this browser, on this device. They are not sent anywhere. Clear best scores deletes them, and so does clearing the browser's site data." },
	],
	seoDescription: "Click speed test for 1 to 100 seconds, plus a spacebar mode. Shows average and peak clicks per second, a bar for each second and how steady you were.",
};
