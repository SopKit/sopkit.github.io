import type { ManualToolContent } from "../../tool-manual-content";

// Behaviour checked in tests/unit/text-lines-engine.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Put a list in random order: paste one item per line, press Shuffle, and every line comes back exactly once in a new position. Press again for another order. It is meant for speaking orders, quiz questions, playlists, vocabulary cards and any list where the first name should not always go first.

## An example

With Ada, Lin, Mo, Grace, Ravi and Sofia in the box and Number the result switched on, one run while testing gave 1. Mo, 2. Sofia, 3. Grace, 4. Lin, 5. Ravi, 6. Ada. Six names can be arranged in 720 ways, so your first result will almost certainly differ.

## Is the order fair?

Each possible order is equally likely. The method is the Fisher-Yates shuffle: starting from the last line, each line swaps places with a randomly chosen line at or before its own position. The random numbers come from the browser's cryptographic generator, and values that would favour some positions are thrown away. To check it, we shuffled three lines 6,000 times; all six orders appeared, each close to 1,000 times.

Sorting a list with a random comparison, a shortcut found in many scripts, does not have this property, and items tend to stay near where they started.

A fair order can still look odd. In a list of six, at least one item stays in its original place in roughly 63 out of 100 shuffles. That is what chance does, not a sign that it failed.

## Good to know

- Blank lines are left out by default, so a trailing Enter does not end up as a gap in the middle. Turn off Leave out blank lines to shuffle them too.
- Repeated lines are kept. If a name is in the list twice, it gets two places.
- Existing numbers such as "1." travel with their line. Remove them first if you plan to number the result.
- The order is not stored anywhere. Copy it before you press Shuffle again, because the previous order cannot be brought back.

To draw one winner, use the random picker, and to divide people into groups, use the random team maker. Shuffling a list and taking the top three is also a fair draw of three.`,
	features: [
		"Random order in which every arrangement is equally likely",
		"Uses the browser's cryptographic random numbers",
		"Every line appears exactly once, duplicates included",
		"Can number the shuffled list",
		"Leaves out blank lines unless you want them",
		"Copy or download the new order",
	],
	howToUse: {
		name: "How to randomise a list",
		steps: [
			{ name: "Enter the list", text: "Paste or type one item per line in Lines to shuffle." },
			{ name: "Add numbers if you want", text: "Turn on Number the result for a running order." },
			{ name: "Shuffle", text: "Press Shuffle. Press it again for a different order, and copy the one you keep." },
		],
	},
	faqs: [
		{ question: "Will I get the same order twice?", answer: "It can happen with very short lists: three items have only six orders. With ten items there are 3,628,800, so a repeat is very unlikely." },
		{ question: "Can I use it to pick winners?", answer: "Yes. Shuffle all entries and take as many from the top as you have prizes. Do it once and in front of witnesses, since anyone could shuffle until they like the result." },
		{ question: "Can I undo a shuffle?", answer: "The original list stays in the first box. An earlier shuffled order cannot be recovered unless you copied it." },
		{ question: "Why is one item still in the same place?", answer: "Because any position is allowed, including the old one. In a longer list, on average one item stays where it was." },
		{ question: "Can I shuffle the words in one line?", answer: "Put each word on its own line first. The comma separator can split a comma-separated or space-separated row into lines." },
	],
	seoDescription: "Paste a list and put its lines in random order. Every arrangement is equally likely, repeats are kept and the result can be numbered.",
};
