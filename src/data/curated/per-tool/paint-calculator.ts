import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Two coats on the walls of a 12 by 12 ft room with 9 ft walls, one door and two windows take about 2.18 gallons of paint, so you would buy three one-gallon tins. Change the room, the openings and the coverage to get your own figure, in gallons or in litres.

## The sum behind it

- Walls: 12 + 12 + 12 + 12 is 48 ft around, times 9 ft high is 432 square feet.
- Openings: one door of 20 and two windows of 15 take off 50, which leaves 382.
- Two coats: 764 square feet to cover.
- Coverage: 764 divided by 350 square feet per gallon is 2.18 gallons, or 8.3 litres.

Turning on Paint the ceiling too adds another 144 square feet. Most people use a different paint there, so it can be better to do the ceiling as a separate sum: note the wall figure first, then compare.

## Coverage decides more than your tape measure

The 350 is a middle-of-the-road starting point. Sherwin-Williams, for one, says a gallon covers about 350 to 400 square feet. The number on your tin is the one to use, and it describes smooth, sealed walls. New plaster, bare drywall and textured or brick walls soak up more, so lower the coverage for them. Going from 350 to 250 raises the example from 2.18 to 3.06 gallons, which is a whole extra tin.

In metric, 350 square feet per gallon is about 8.6 square metres per litre. Tins can promise much more: Dulux in the UK gives up to 13 for its standard matt. "Up to" means on a good day, so take a little off.

## Coats and tins

Two coats is normal for a repaint in a similar colour. A strong colour change, or white over dark, may need three, or a primer first. Primer has its own coverage and should be worked out on its own with one coat.

Tins of shows how many to buy at the size you enter. It rounds up, so look at the exact volume as well: 2.18 gallons is two tins plus a quart, which can be cheaper than three. Buy everything at once and check that the batch numbers match, or mix the tins together before you start.

## Rooms that are not a box

Length and width describe a plain rectangle. For an L-shaped room, measure around the walls, halve that, and split it between Length and Width: a room 60 ft around works as 15 by 15. That trick gives the right walls but not the right ceiling. Sloped walls and stairwells need measuring piece by piece. Trim, doors and window frames are not counted.`,
	features: [
		"Gallons and litres, with the room converted when you switch",
		"Door and window sizes you can change instead of fixed deductions",
		"Ceiling as an option",
		"Coverage taken from your own tin",
		"Tins to buy at any tin size, with a cost if you add a price",
		"Shows walls, openings and area per coat, so you can check the sum",
	],
	howToUse: {
		name: "How to work out how much paint you need",
		steps: [
			{ name: "Measure the room", text: "Choose the units and enter Length, Width and Wall height." },
			{ name: "Count the openings", text: "Fill in Doors and Windows, and correct the size of one if yours are unusual." },
			{ name: "Read the tin", text: "Enter Coats and copy the Coverage from the label." },
			{ name: "Set the tin size", text: "Tin size and Price per tin give the number of tins and the cost." },
		],
	},
	faqs: [
		{ question: "How much paint do I need for a 12x12 room?", answer: "About 2.2 gallons for two coats on 9 ft walls with a door and two windows, at 350 square feet per gallon. With 8 ft walls it is about 1.9 gallons." },
		{ question: "How many square feet does a gallon of paint cover?", answer: "Around 350 to 400 for one coat on a smooth, sealed wall. Rough or bare surfaces get less out of it." },
		{ question: "How much does a litre of paint cover?", answer: "About 8.6 square metres per coat at the default used here. Labels go higher, up to 13 on some Dulux tins, for smooth sealed walls." },
		{ question: "Should I subtract doors and windows?", answer: "Yes for large ones. One small window makes little difference, and leaving it in gives you some spare for touch-ups." },
		{ question: "Do I need two coats if the paint says one coat?", answer: "Sometimes one is enough over a similar colour in good condition. Work out two if you are not sure, because a second tin bought later may not match exactly." },
	],
	seoDescription: "Work out gallons or litres of paint for a room from its size, doors, windows and coats. Uses the coverage on your own tin and counts the tins to buy.",
};
