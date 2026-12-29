import type { ManualToolContent } from "../../tool-manual-content";

// Written from NameWheel.tsx, lib/random/wheel.ts and lib/random/secure-int.ts. Checked in tests/unit/random-picker.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Type names one per line, press Spin, and the wheel stops on one of them at random. Every line has the same chance. The names can be anything: pupils, prizes, restaurants, chores, or just Yes and No.

## Three ways to pick

- Spin the wheel shows one winner at a time. It is the one for a class or a live draw where people want to watch.
- Draw several picks a number of names in one go and lists them in the order drawn, for example 5 winners out of 700 entries.
- Shuffle list puts everybody in random order. Use it for speaking order, or read it from the top in groups of four to make teams.

## Is the draw fair?

The winner is chosen first and the wheel is then turned to that slice, so the speed of the spin or the moment you press cannot change the result. The random numbers come from the browser's security generator, the one used for encryption keys, and the leftover values that would favour the first names slightly are thrown away.

With 8 names each has a 1 in 8 chance, on every spin. A name that won last time is just as likely to win again. If that is not what you want, switch on Take winners off the wheel: each winner leaves before the next spin, and nobody wins twice.

A name typed twice gets two slices and twice the chance. The page points out repeated names, so you can remove them or leave them in as extra tickets.

## Limits

The wheel takes up to 500 names. With more than a hundred or so the names on the slices are too small to read, and above 200 they are left out, but the winner is always shown in large type under the wheel. Draw several and Shuffle list accept up to 10,000 lines.

Nothing here proves to others that you did not spin again until you liked the answer. For a prize draw with rules, record the screen or spin with a witness, and keep the list of entries.

If your device is set to reduce motion, the wheel does not turn and the result appears at once.`,
	features: [
		"Spinning wheel for up to 500 names, with an equal slice for each line",
		"Winners can leave the wheel automatically or with one press",
		"Draw several winners at once without repeats",
		"Ready-made lists for yes or no, yes, no, maybe and the numbers 1 to 10",
		"Results of the visit in a list you can copy",
		"Names stay in your browser and are there when you come back",
	],
	howToUse: {
		name: "How to spin a wheel of names",
		steps: [
			{ name: "Enter the names", text: "Type or paste one name per line in the Names box, or press a ready-made list such as Yes or no." },
			{ name: "Set the spin", text: "Choose Length of a spin and switch on Take winners off the wheel if nobody may win twice." },
			{ name: "Spin", text: "Press Spin. The name at the pointer is shown under the wheel and added to the results." },
			{ name: "Or draw many", text: "Open Draw several, enter how many you need and press Draw names." },
		],
	},
	faqs: [
		{ question: "Can I make a yes or no wheel?", answer: "Yes. Press Yes or no under the Names box and spin. Each side takes half of the wheel, so each has a 50% chance." },
		{ question: "Can I set who wins?", answer: "No. There is no hidden setting. The only way to change the odds is to enter a name more than once, and the page shows when you do." },
		{ question: "How do I pick more than one winner?", answer: "Use Draw several and type the number, or keep spinning with Take winners off the wheel switched on." },
		{ question: "Are the names sent anywhere?", answer: "No. They are kept in this browser so the list is still there next time. Press Clear on a shared computer." },
		{ question: "Can I paste names from a spreadsheet?", answer: "Yes. Copy one column and paste it. Each cell becomes a line, and empty lines are ignored." },
	],
	seoDescription: "Spin a wheel of names, make a yes or no wheel, or draw several winners from a list. Every line has the same chance. Up to 500 names on the wheel.",
};
