import type { ManualToolContent } from "../../tool-manual-content";

// Written from WorldClock.tsx and lib/utilities/time-zone.ts. Checked in tests/unit/new-utility-tools.test.ts.
export const content: ManualToolContent = {
	whatItIs: `The world clock shows the time right now in nine cities, from Los Angeles to Sydney, next to your own, and you can add any other. Each card also says how far ahead or behind you that city is, and whether it is already tomorrow there or still yesterday.

## An example from India

At 9:30 in the morning of 30 December 2026 in India, the cards read:

- Los Angeles: 8:00 PM, yesterday, 13 h 30 min behind
- London: 4:00 AM, 5 h 30 min behind
- Kathmandu, once you add it: 9:45 AM, 15 min ahead
- Sydney: 3:00 PM, 5 h 30 min ahead

The half and quarter hours are real. India, Nepal and some other places do not sit on a whole hour.

## When the clocks change

Differences between cities are not fixed. London is 5 h 30 min behind India in winter and 4 h 30 min in summer. Where a clock change is coming within about a year, the card gives the date: New York goes forward on 14 March 2027 and London two weeks later, on 28 March. In those two weeks the gap between the two cities is an hour shorter than usual, which is when calls between them go wrong.

India, Japan, Singapore and Dubai do not change their clocks, so their cards have no such line.

## Adding a place

Type a city and press Add. The list of zones in your browser names only a few cities per country, so many large ones are not in it. Well-known ones are matched to the right zone here: Chennai and Mumbai both use Asia/Kolkata. For a smaller town, enter the nearest big city in the same country, or a zone name such as America/Denver.

Short forms like IST are refused on purpose, since India, Ireland and Israel all use those three letters.

## Where the time comes from

Your device's clock gives the moment and your browser's time zone data gives the rules. If the device is two minutes slow, every card is two minutes slow. If a government changes its rules at short notice, the browser needs an update to know.`,
	features: [
		"Live time in up to 40 cities, with your own on top",
		"Hours ahead or behind you, with yesterday and tomorrow marked",
		"Date of the next clock change for each city that has one",
		"12-hour or 24-hour display",
		"Sort from west to east",
		"Your list of cities is kept in this browser",
	],
	howToUse: {
		name: "How to see the time in other cities",
		steps: [
			{ name: "Find the city", text: "Read its card for the time, the date and the difference from you." },
			{ name: "Add one", text: "Type a name under Add a city and press Add." },
			{ name: "Tidy the list", text: "Remove a card with its cross, or press Sort west to east." },
			{ name: "Choose the format", text: "Switch on 24-hour clock if you prefer 15:00 to 3:00 PM." },
		],
	},
	faqs: [
		{ question: "Can I look up a time in the future?", answer: "Not here, this page shows the present. The Time Zone Converter takes any date and time." },
		{ question: "Why is my city missing?", answer: "It is not in the browser's list of time zones. Enter the nearest large city that keeps the same time." },
		{ question: "Does it take daylight saving time into account?", answer: "Yes, each city uses its own rules for today's date, and the next change is written on the card." },
		{ question: "Why does the page show the wrong time for me?", answer: "It repeats your device's clock and time zone. Set both to automatic in the settings of the device." },
		{ question: "How do I get the original cities back?", answer: "Press Usual cities. It replaces your list with the nine from the start." },
	],
	seoDescription: "See the time now in cities around the world, how many hours ahead or behind you they are, and when their clocks change next. Uses your device's clock.",
};
