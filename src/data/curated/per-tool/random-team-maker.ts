import type { ManualToolContent } from "../../tool-manual-content";

// Written from RandomTeamMaker.tsx and src/lib/random/teams.ts. Checked in tests/unit/random-team-maker.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Paste a list of names, say how many teams you want or how many people belong in each, and everyone is put in a random team. Press Shuffle again if you want a different split, and Copy to paste the teams into a chat or a document.

## How the split works

The list is shuffled, then dealt out one name at a time, like cards round a table. That has two effects. Every order of the names is equally likely, so nobody gains from being first on the list. And team sizes never differ by more than one: ten people in three teams become one team of 4 and two of 3. The hint under the number shows the sizes before you press the button.

With People per team, the group is rounded up to enough teams for everyone. For 23 people in teams of 5 you get five teams, three with 5 people and two with 4. Four full teams and three people left over would also be possible, and you can have something close to that by choosing 4 under Number of teams, which gives 6, 6, 6 and 5.

The shuffle uses the browser's cryptographic random generator, with uneven leftovers thrown away, so no position is favored.

## Pasting a list

Copy names from a spreadsheet column, a register or a message. Numbers and bullets at the start of a line are removed, so "3. Divya" becomes "Divya". The page warns you when a name appears twice, in case someone signed up twice. Both entries still get a place, since two people can share a name.

You can enter up to 2,000 names. They stay in the page and are gone when you close it, which matters for a class list.

## When random is not enough

A random split ignores skill, age and who gets along. If you need balance, make it part of the draw:

- Split each skill level separately, then join team 1 with team 1, and so on.
- To keep two people together, enter them on one line as "Ana and Ben". They count as one place, so expect that team to be one person larger.
- Decide before the first press how many shuffles you allow. Pressing until the result looks right is choosing, not chance.`,
	features: [
		"Splits by number of teams or by people per team",
		"Team sizes that differ by one person at most, shown before you draw",
		"Removes list numbers and bullets from pasted names",
		"Warns about names that appear more than once",
		"Copies all teams as plain text with a heading for each",
	],
	howToUse: {
		name: "How to make random teams",
		steps: [
			{ name: "Enter the people", text: "Press Clear, then paste or type the names, one per line." },
			{ name: "Choose the split", text: "Open Number of teams or People per team and enter the number." },
			{ name: "Draw", text: "Press Make teams. The teams appear next to the list, or below it on a phone." },
			{ name: "Share", text: "Press Copy and paste the teams where everyone can see them." },
		],
	},
	faqs: [
		{ question: "What if the group does not divide evenly?", answer: "Some teams get one person more. Chance decides who is in the larger teams." },
		{ question: "Can I set captains?", answer: "Leave the captains off the list and split the others into that many teams. Then give each captain a team." },
		{ question: "Will I get the same teams if I press again?", answer: "Almost never. Ten people can be split into teams of 4, 3 and 3 in 2,100 ways, and larger groups in far more." },
		{ question: "Are the names stored anywhere?", answer: "No. They are not sent or saved, so copy the result before you close the page." },
		{ question: "Can I use it to make pairs?", answer: "Yes. Choose People per team and enter 2. With an odd number of people, one person is alone, so you may prefer to enter 3." },
	],
	seoDescription: "Split a list of names into random teams by number of teams or people per team. Sizes differ by one at most, and pasted numbered lists are cleaned up.",
};
