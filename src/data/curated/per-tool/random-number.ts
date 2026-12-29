import type { ManualToolContent } from "../../tool-manual-content";

// Written from NumberGeneratorTool.tsx and src/lib/random/number-set.ts. Fairness is tested in tests/unit/random-number.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Set a minimum and a maximum, press Generate, and you get a random number between them, both ends included. Ask for up to 10,000 at a time, with or without repeats, in whole numbers or with up to six decimal places.

The buttons at the top fill in common draws: 1 to 100, 1 to 10, six lottery numbers from 49, a 6-digit PIN, two dice, and decimals between 0 and 1.

## Where the randomness comes from

Every draw uses crypto.getRandomValues, the generator your browser also uses for encryption keys. It is seeded by the operating system, and nobody can work out the next number from the ones before it. The ordinary Math.random function gives no such promise, so this page does not use it.

A good source is only half of the job. Suppose you take a random number from 0 to 9 and want a die roll. If you divide by 6 and keep the remainder, the results 0 to 3 come up twice as often as 4 and 5. This is called modulo bias. The generator here draws 53 random bits and throws the draw away when it falls in the incomplete last group, so each value in your range has exactly the same chance.

## Repeats, or no repeats

- With No repeats on, numbers are drawn like balls from a bag. Use it for raffles, seat numbers and picking students from a register.
- With it off, each number is independent, like throwing a die again. Use it for PINs, dice and simulations. Six digits from 0 to 9 contain a repeated digit about 85% of the time, so a doubled digit in a PIN is normal.

If you ask for more different numbers than the range holds, the page tells you how many there are.

## Decimals

Between 0 and 1 with one decimal place there are eleven values: 0.0, 0.1 and so on up to 1.0. Each has a chance of 1 in 11. Many generators round a random fraction instead, which gives the two ends only half the chance of the others.

## Checking a batch

For two or more numbers the page shows the sum, average, median and the lowest and highest value. A thousand draws from 1 to 100 should average close to 50.5. A small batch can be far from that and still be fair.

Lottery numbers from here are as good as any others and no better: every combination of six from 49 has the same chance, 1 in 13,983,816.`,
	features: [
		"Any range of whole numbers, including negative ones",
		"Up to six decimal places, with both ends as likely as the middle",
		"1 to 10,000 numbers per draw, with a switch for no repeats",
		"Order as drawn, smallest first or largest first",
		"Copy or download as commas, lines, spaces, JSON or a numbered list",
		"Sum, average, median, lowest and highest for each batch",
	],
	howToUse: {
		name: "How to generate a random number",
		steps: [
			{ name: "Set the range", text: "Type the Minimum and Maximum, or press a ready-made range above them." },
			{ name: "Choose how many", text: "Enter How many, and Decimal places if you need them." },
			{ name: "Decide on repeats", text: "Leave No repeats on for a raffle. Turn it off for dice, PINs and independent draws." },
			{ name: "Generate", text: "Press Generate, and press it again for a new draw." },
			{ name: "Take the list", text: "Choose a Format, then copy or download the numbers." },
		],
	},
	faqs: [
		{ question: "Are the minimum and maximum included?", answer: "Yes. With 1 and 10 you can get 1, 10 and everything between, each with a chance of 1 in 10." },
		{ question: "Is this really random?", answer: "The numbers come from the browser's cryptographic generator, which is seeded from unpredictable events collected by the operating system. No earlier draw has any effect on the next." },
		{ question: "Can I use it for a raffle or giveaway?", answer: "Yes, for a draw where people trust you to press the button once. Nothing here proves to others which numbers came up, so record your screen if someone may question the result." },
		{ question: "How do I pick a random number without repeats?", answer: "Keep No repeats on and draw all the numbers in one go. Separate presses are separate draws and can repeat earlier numbers." },
		{ question: "Can I use the PIN for my bank card?", answer: "It is drawn from a secure source and stays in your browser. Avoid it only if others can see your screen or your clipboard." },
		{ question: "Why did I get the same number twice in a row?", answer: "It happens. From 1 to 10, one draw in ten matches the draw before it." },
	],
	seoDescription: "Pick a random number between any two values, or up to 10,000 at once. No repeats, decimals, sorting and lottery or PIN presets, drawn without bias.",
};
