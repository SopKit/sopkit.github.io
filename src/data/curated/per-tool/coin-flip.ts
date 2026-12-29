import type { ManualToolContent } from "../../tool-manual-content";

// Written by hand from the behaviour of CoinFlip.tsx. The probabilities are
// checked in tests/unit/coin-flip.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Press Flip coin, or the space bar, and the coin lands on heads or tails with an equal chance of each. You can also toss up to 1,000 coins in one go, play a best of 3, 5 or 7 to settle an argument, or rename the sides to the two things you are choosing between.

## How the flip stays fair

Each result is one random bit from the browser's cryptographic generator, crypto.getRandomValues, the same source used to make encryption keys. A random byte holds eight bits, and each coin uses one of them: 0 is the first side, 1 is the second. Nothing is divided or rounded, so there is no remainder that could tilt the odds. The side is chosen before the coin starts to spin; the animation only shows it.

If your device is set to reduce motion, the spin is skipped and the result appears at once.

## What heads or tails odds look like in practice

Fair does not mean evenly spread. These figures are exact for a fair coin:

- Five heads in five flips: 1 in 32, or 3.125%.
- Exactly 5 heads in 10 flips: 24.6%. An even split is the most likely single outcome, yet it fails to happen about three times in four.
- Exactly 50 heads in 100 flips: 8.0%.
- Five or more heads in a row somewhere in 100 flips: 81.0%.
- A streak of five or more of either side somewhere in 100 flips: 97.2%.

The last two surprise people. A streak of five looks suspicious when you are watching for it, but 100 flips contain 96 places where one could begin. A list of 100 flips with no such streak is the unusual one.

After ten flips, the Totals panel shows the range a fair coin stays inside in at least 95% of sessions. For 100 flips it is 40 to 60 heads; for 1,000 it is 469 to 531.

Worked example: while testing this page we pressed Flip 1,000 coins and got 473 heads and 527 tails, or 47.3% heads. That looks lopsided and is still inside the range. The same session held a streak of 12 tails. Streaks of ten or more turn up in about 62% of runs of 1,000 flips.

## The gambler's fallacy

After five tails in a row, the chance of heads on the next flip is still 50%. The coin has no memory and nothing is due. The 1 in 32 figure applies before the first flip; once four tails have landed, a fifth is an even bet.

The percentage does drift towards 50% as you flip more, but not because the coin makes up for earlier results. Being 27 heads short of even is 2.7% of 1,000 flips but only 0.27% of 10,000.

## Best of 3, 5 or 7

A longer series does not make a fair coin fairer: each side starts with the same 50% chance of winning it. What changes is the suspense, and that nobody can ask for best of three after losing. A best of 3 is over in two flips half the time, and a best of 7 goes to the seventh flip 31.25% of the time. Flips in a series also count towards the totals.

## Is a real coin exactly 50/50?

Almost. Researchers led by František Bartoš recorded 350,757 hand-tossed flips and found that a coin landed on the side it started on 50.8% of the time, with a 95% interval of 50.6% to 50.9%. Heads against tails came out even, at 50.0%. So the small bias favours whichever side faces up at the start. If you cannot see that side before you call, it gives you no advantage. The coin on this page has no starting side in that sense, because its spin does not decide anything.

## Good to know

- Totals, streaks and history last until you press Reset totals or close the page.
- Renaming the sides keeps the counts, so reset first if you are starting a new question.
- Copy history copies every flip in order, up to the latest 10,000, with the totals on top. It pastes into a spreadsheet or a class worksheet.
- For three or more options, use Random Picker. For dice, use the Dice Roller.
- Use it for games, chores and lessons. Do not use it where a third party must be able to check the draw, since nothing on this page proves to someone else which flips you made.`,
	features: [
		"Flips one animated coin, or 2 to 1,000 coins at once",
		"One cryptographic random bit per coin, with no rounding step that could favour a side",
		"Running totals, percentages and longest streak, with the range a fair coin usually stays in",
		"Best of 3, 5 or 7 mode that keeps score and stops when a side has won",
		"Your own names for the two sides, up to 20 characters each",
		"History in order, with a copy button",
		"Space or Enter to flip, an optional landing sound that starts off, and no spin when your device reduces motion",
	],
	howToUse: {
		name: "How to flip a coin online",
		steps: [
			{ name: "Flip", text: "Press Flip coin, or press Space or Enter while the coin is on screen. The result is written under the coin." },
			{ name: "Flip more at once", text: "Type a number in Coins at once, or press 10, 100 or 1,000, then press the flip button." },
			{ name: "Settle a decision", text: "Open Best of 3, 5 or 7, choose the length and keep flipping until one side wins." },
			{ name: "Name the sides", text: "Replace Heads and Tails under Sides and sound, for example with Tea and Coffee." },
			{ name: "Keep or clear the record", text: "Use Copy history to save the flips, or Reset totals to start again from zero." },
		],
	},
	faqs: [
		{ question: "Is this coin flip really 50/50?", answer: "Yes. Each flip uses one bit from the browser's cryptographic random generator, and a bit is 0 or 1 with equal probability. Earlier flips have no effect on it." },
		{ question: "What are the odds of getting heads five times in a row?", answer: "In exactly five flips it is 1 in 32, or 3.125%. Somewhere within 100 flips, a run of five or more heads appears 81.0% of the time." },
		{ question: "If I get tails several times, is heads more likely next?", answer: "No. The next flip is still 50%. Expecting the coin to even things out is called the gambler's fallacy." },
		{ question: "Can I flip 100 or 1,000 coins at once?", answer: "Yes. Press 100 or 1,000 under Coins at once, or type any whole number from 1 to 1,000. The heads and tails counts appear at once." },
		{ question: "Does best of three make a coin toss fairer?", answer: "No. With a fair coin each side wins a best of three half the time, the same as a single flip. It only takes longer." },
		{ question: "Can I use it for yes or no?", answer: "Yes. Type Yes and No in First side and Second side, and the coin, totals and history all use those words." },
		{ question: "Are real coins biased?", answer: "Slightly, towards the side facing up when tossed. A study of 350,757 flips measured 50.8% for the same side, while heads and tails overall came out even." },
	],
	seoDescription: "Flip a coin for heads or tails with a fair random result. Toss up to 1,000 at once, play best of 3, 5 or 7, and see totals, streaks and the real odds.",
};
