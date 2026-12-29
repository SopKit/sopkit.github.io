import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A 20 ft by 8 ft wall with one door, built one layer thick in US modular brick, needs 954 bricks. With 5% extra you would order 1,001, along with about 8.8 cubic feet of mortar. Put in your own wall, brick and joint, in feet or in metres, and the page gives the brick count, the mortar, the cement in bags and the sand.

## Bricks per square foot and per square metre

Each brick covers its own face plus one mortar joint along the length and one along the height. A US modular brick is 7 5/8 by 2 1/4 inches on the face; with a 3/8 inch joint it takes up 8 by 2 5/8 inches, which gives 6.86 to the square foot. The same sum for the other sizes in the list, one layer thick:

- US standard, 8 inches long: 6.55 per square foot
- UK, 215 × 102.5 × 65 mm: 59.3 per square metre, usually quoted as 60
- Indian modular, 190 × 90 × 90 mm: 50 per square metre
- Indian traditional, 230 × 110 × 70 mm: 52.1 per square metre

The Brick Industry Association's Technical Note 10 lists 655 standard bricks per 100 square feet, which matches. For modular bricks it lists 675, a little under the 686 here, because it counts three courses as exactly 8 inches.

A one-brick wall has two layers and takes twice as many. In a wall two layers thick the calculator also fills the joint between them with mortar.

## Where the mortar figure comes from

It is what is left of the wall after the bricks are taken out. For modular brick that makes 5.5 cubic feet per 100 square feet, the same as in the BIA table. An extra 15% is added for what gets dropped, squeezed out or left in the barrow, and you can change that.

Cement and sand are worked out by volume. Dry material settles when water goes in, so the volume is raised by a third (a factor of 1.33) before it is divided. At 1 : 4 one fifth is cement, taken as 1,440 kg per cubic metre. For the wall above that is 95.9 kg, or two 50 kg bags, and 9.4 cubic feet of sand. The figures suit plain cement and sand. If you use lime or a ready-made masonry cement, take only the mortar volume from here and follow the bag.

## Before you order

- Measure the brick you will really get. Sizes differ between makers, and a list that says 9 × 4 1/2 × 3 inches may already include the joint.
- Take out openings, but not small ones. Bricks cut to fit around a vent are mostly lost.
- Go above 5% for old bricks, many corners or a pattern with cuts. Bonds with header bricks through the face need more than the plain running bond assumed here.
- Try to get all face bricks from one batch, because the colour can shift between firings.

Footings are a separate job: the concrete calculator on this site covers those. A garden wall that holds back soil, or any wall that carries a load, needs a design and not just a count.`,
	features: [
		"Five brick sizes from the US, UK and India, or any size you type",
		"Half-brick, one-brick and one-and-a-half-brick walls",
		"Leaves out doors and windows by area",
		"Mortar from the real gaps in the wall, not a flat 30% of its volume",
		"Cement in 50 kg, 25 kg or 94 lb bags and sand for 1 : 3 to 1 : 6 mixes",
		"Separate extras for broken bricks and wasted mortar",
		"Keeps your wall when you switch between feet and metres",
	],
	howToUse: {
		name: "How to estimate bricks for a wall",
		steps: [
			{ name: "Measure the wall", text: "Pick the units, then fill in Wall length and Wall height. Add up the openings in Doors and windows." },
			{ name: "Set the thickness", text: "Half brick is a single layer, as in a veneer or a cavity wall's outer skin." },
			{ name: "Choose the brick", text: "Pick one under Brick size, or type the four sizes yourself." },
			{ name: "Adjust the extras", text: "Set Extra bricks, Extra mortar, Cement : sand and the bag size you can buy." },
			{ name: "Order", text: "What to buy lists the bricks, bags and sand." },
		],
	},
	faqs: [
		{ question: "How many bricks do I need per square metre?", answer: "60 for a half-brick wall in standard UK bricks with 10 mm joints, and 120 for a one-brick wall. Indian modular bricks take 50 and 100." },
		{ question: "How many bricks are in 100 square feet?", answer: "About 675 to 686 modular bricks or 655 standard ones in a single layer with 3/8 inch joints, before breakage." },
		{ question: "How many bricks make 1 cubic metre of brickwork?", answer: "500 Indian modular bricks, counting each one with its joint as 200 × 100 × 100 mm." },
		{ question: "Does it work for paving?", answer: "Yes, if the bricks lie flat. Enter the brick's width as Brick height and its thickness as Brick depth, and ignore the cement figures if you lay on sand." },
		{ question: "Which mix should I use, 1 : 4 or 1 : 6?", answer: "The calculator only does the quantities. Exposed walls and thin walls often get the stronger mix, but the drawings or your local code decide." },
		{ question: "Why is the count lower than the shop's?", answer: "Shops often build waste in, or round up to full pallets. Compare the figure before the extra, which is shown under the result." },
	],
	seoDescription: "Count bricks, mortar, cement bags and sand for a wall in feet or metres. US, UK and Indian brick sizes, wall thickness, openings and extra for breakage.",
};
