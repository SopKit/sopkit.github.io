import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This calculator covers the three kinds of probability question that come up most: one event, two events together, and the same thing tried several times. Drawing an ace from 52 cards has a chance of 4 ÷ 52, about 7.69% or 1 in 13. Rolling at least one six in four throws of a die has a chance of 51.77%.

## One event

Count the outcomes you want and divide by all possible outcomes. This only works if every outcome is equally likely, as with cards, dice or tickets in a hat. The chance that it will or will not rain cannot be counted that way: two possibilities do not make it 50%.

Odds are another way to say the same thing. For the ace they are 1 to 12 in favour, one ace for every twelve other cards. Reading "1 to 12" as "1 in 12" is a common slip. It means 1 in 13.

## Two events

For independent events, where one has no influence on the other, multiply to get both: heads and a six is 1/2 × 1/6 = 1/12. For either one, add and take away the overlap: 1/2 + 1/6 − 1/12 = 7/12, or 58.33%. Without that subtraction the case where both happen is counted twice.

Mutually exclusive events cannot happen together, like a two and a five on one die. Then "both" is 0 and "either" is a plain sum, 1/6 + 1/6 = 1/3.

Drawing two cards without putting the first one back is neither of these, because the first draw changes the second. Two aces in a row is 4/52 × 3/51, about 0.45%. The independent setting would give 0.59%.

## Repeated tries

The last tab uses the binomial distribution. It needs a fixed number of tries, two results per try and the same chance each time. You can ask for exactly, at least or at most a number of successes, and the table shows them all.

- Exactly 5 heads in 10 flips: 24.61%. Even the most likely result fails to appear three times out of four.
- At least one win in 20 tries at 5% each: 64.15%, not 100%. Chances do not add up from try to try.

Earlier results do not change the next one either. After five heads in a row a fair coin still lands on heads half the time.

Up to 100,000 tries are supported. Small chances are shown as a power of ten, and percentages are rounded to six significant digits.`,
	features: [
		"One event from counted outcomes, with fraction and odds",
		"Both, either, neither and exactly one of two events",
		"Exactly, at least and at most k successes in up to 100,000 tries",
		"Reads chances as 0.25, 25% or 1/4",
		"Every answer as a percentage, a decimal and 1 in N",
		"Expected number of successes and standard deviation for repeated tries",
	],
	howToUse: {
		name: "How to calculate a probability",
		steps: [
			{ name: "Pick the kind of question", text: "One event for a single draw or roll, Two events for a combination, Repeated tries for the same thing done several times." },
			{ name: "Enter counts or chances", text: "One event asks for Outcomes you want and All possible outcomes. The other tabs take a chance such as 1/6." },
			{ name: "Describe the situation", text: "Choose How A and B relate, or whether You want at least, exactly or at most that many successes." },
			{ name: "Read the panel and the table", text: "The large figure answers the question. The table lists the related chances." },
		],
	},
	faqs: [
		{ question: "How do I find the chance of something happening at least once?", answer: "Work out the chance that it never happens and subtract it from 1. For four dice that is 1 − (5/6)^4 = 51.77%. The Repeated tries tab does it with 1 success and At least." },
		{ question: "What is the difference between odds and probability?", answer: "Probability compares the wanted outcomes with all outcomes, odds compare them with the unwanted ones. A probability of 1/4 equals odds of 1 to 3." },
		{ question: "When do I multiply and when do I add?", answer: "Multiply when both things have to happen and they are independent. Add when either one will do, and subtract the overlap if both are possible at once." },
		{ question: "What is the chance of rolling 7 with two dice?", answer: "6 of the 36 combinations add up to 7, so 1/6 or 16.67%. Enter 6 and 36 under One event." },
		{ question: "Can it work out lottery odds?", answer: "The number of combinations comes first. For 6 numbers out of 49 there are 13,983,816, which nCr(49, 6) on the scientific calculator gives. Then enter 1 and that number here." },
	],
	seoDescription: "Work out the chance of one event, of two events together, or of at least, exactly or at most k successes in n tries. Shows percent, fraction and odds.",
};
