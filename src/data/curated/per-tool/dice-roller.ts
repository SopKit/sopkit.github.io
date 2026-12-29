import type { ManualToolContent } from "../../tool-manual-content";

// Written from DiceRoller.tsx and src/lib/random/dice.ts. Odds are checked in tests/unit/dice-roller.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Choose a die from d4 to d100, say how many, and press Roll. You see each die, the total, and how likely it was to roll that total or more. Up to 100 dice at once, with a bonus added if your game uses one.

## Dice notation

2d6 + 3 means two six-sided dice, added together, plus 3. The number before the d is how many dice, the one after it is how many sides. The button always shows the roll it is about to make in this form. For a die that is not in the row of buttons, type its sides: 3 for a d3, 2 for a coin, 30 for a d30.

## Advantage and disadvantage

Some games let you roll two d20 and keep the better one, or make you keep the worse one. Press d20 advantage or d20 disadvantage and the unused die is crossed out. The gain is easy to underestimate:

- One d20 averages 10.5 and reaches 15 or more 30% of the time.
- With advantage the average is 13.825, and 15 or more comes up 51% of the time.
- With disadvantage the average is 7.175, and 15 or more falls to 9%.

A natural 20 is 5% on one die and 9.75% with advantage.

## Why 7 is common and 12 is rare

Two dice can land in 36 ways. Six of them make 7, but only one makes 12. So a total of 7 or more has a chance of 58.3%, 10 or more has 16.7%, and 12 has 2.8%. The more dice you add, the more the totals gather around the average: eight d6 can reach 48, but 36 or more happens only about 6% of the time.

The line Chance of this total or more is exact. It is worked out from every combination and not from sample rolls.

## Are the rolls fair?

Each face has the same chance. The browser's cryptographic generator supplies the number, and draws that would favor some faces are repeated. A real die can be slightly uneven, and a virtual one cannot. It also cannot remember: three 1s in a row do not make a 6 more likely.

The last 20 rolls are listed under the dice so a group can check what was rolled. They are kept only while the page is open.`,
	features: [
		"d4, d6, d8, d10, d12, d20 and d100, or any die from 2 to 1,000 sides",
		"1 to 100 dice in one roll, plus or minus a fixed number",
		"Keep only the highest or lowest die",
		"Exact chance of the total you rolled or better",
		"Pips on six-sided dice, numbers on all others",
		"List of the last 20 rolls that you can copy",
	],
	howToUse: {
		name: "How to roll dice online",
		steps: [
			{ name: "Pick the die", text: "Press d6, d20 or another type, or type a number under Sides." },
			{ name: "Set the amount", text: "Enter Number of dice, and a bonus under Add to the total if you have one." },
			{ name: "Choose what counts", text: "Leave Count on All dice, or keep only the highest or lowest." },
			{ name: "Roll", text: "Press the Roll button or the Enter key. Earlier results move to Recent rolls." },
		],
	},
	faqs: [
		{ question: "What does 1d20 + 5 mean?", answer: "Roll one twenty-sided die and add 5, for a result from 6 to 25. Set Number of dice to 1, press d20 and type 5 under Add to the total." },
		{ question: "How do I roll a d100?", answer: "Press d100. It gives 1 to 100 directly, so there is no need to read two ten-sided dice as tens and ones." },
		{ question: "Can I roll different dice together?", answer: "Not in one press. Roll each kind separately and read the totals in Recent rolls." },
		{ question: "What is the average of 3d6?", answer: "10.5. One six-sided die averages 3.5, and averages add up." },
		{ question: "Can I flip a coin with it?", answer: "You can roll a die with 2 sides and call 1 heads. The Coin Flip tool shows real heads and tails and keeps score." },
	],
	seoDescription: "Roll d4 to d100 or any die up to 1,000 sides, add a bonus, keep the highest or lowest, and see the exact odds of your total. Shows the last 20 rolls.",
};
