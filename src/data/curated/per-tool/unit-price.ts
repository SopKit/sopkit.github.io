import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Is the 450 g jar at 4.00 a better buy than the 1 kg jar at 7.20? The big one is: 0.72 per 100 g against 0.89, so the small jar costs 23.5% more for the same amount. Enter the price and size of each pack and this page ranks them, even when one label is in grams and the other in pounds.

## Why the shelf label is not always enough

Many shops print a unit price, but often not on the same basis. One brand is priced per 100 g and the next per kilogram, or loose fruit per pound and the bag per piece. Offers make it worse, because the label may still show the price without the offer. Here every pack is converted to one base unit first, and the table then lists each of them per 100 g, kilogram, ounce and pound, or the matching units for liquids.

## Multipacks

Number inside is for packs within a pack. Twelve cans of 12 fl oz for 7.20 is 144 fl oz, or 0.05 per ounce. For toilet paper or kitchen roll, put the rolls in Number inside and the sheets per roll in Size of each, with pieces as the unit. Counting rolls alone hides how long they are.

For a buy-one-get-one offer enter the price you pay and double the number inside.

## What can be compared

Weight goes with weight, volume with volume, length with length, pieces with pieces. The page refuses to mix them, because 500 g and 500 ml are only the same for water. Watch the two kinds of ounce: oz on a cheese is weight, while fl oz on a juice is volume. Gallons, quarts, pints and fluid ounces here are the US sizes. An imperial pint is 568 ml, so enter British beer or milk in ml.

## When the cheaper pack is not the better one

- Half of a big bag that goes off costs you the price of the whole bag. If you will throw away more than the saving, take the small one.
- For tins in liquid, use the drained weight, which is printed separately.
- Concentrates should be compared by what they make. A squash diluted 1 to 9 gives ten times its own volume.
- Detergent is better compared per wash: enter the number of washes as pieces.`,
	features: [
		"Compares two to eight packs at once",
		"Mixes grams, kilograms, ounces and pounds, or millilitres, litres and US liquid sizes",
		"Counts multipacks, rolls and sheets",
		"Shows how much more each other pack costs for the same amount",
		"Stops you comparing weight with volume by mistake",
	],
	howToUse: {
		name: "How to compare prices by unit",
		steps: [
			{ name: "Enter the first pack", text: "Fill in Price, Size of each and Unit for Pack A. Leave Number inside at 1 for a single item." },
			{ name: "Enter the others", text: "Do the same for Pack B, and press Add a pack for more." },
			{ name: "See the winner", text: "Best value names the cheapest pack and how much more the rest cost." },
			{ name: "Check the table", text: "Price per unit lists every pack per 100 g, kg, oz and lb, so you can match a shelf label." },
		],
	},
	faqs: [
		{ question: "How do you calculate unit price?", answer: "Divide the price by the quantity. 4.00 for 450 g is 0.00889 per gram; multiply by 100 to get 0.89 per 100 g." },
		{ question: "Is the bigger pack always cheaper per unit?", answer: "No. Medium sizes are often on offer, and some large packs cost more per gram than two smaller ones. That is why it is worth checking." },
		{ question: "How do I compare price per ounce with price per 100 g?", answer: "One ounce is 28.35 g. Enter each pack in its own unit and read both prices in the table." },
		{ question: "Can I compare a price per kilogram with a pack?", answer: "Yes. Enter the shelf price as Price, 1 as Size of each and kg as the unit." },
		{ question: "Why does it say my packs cannot be compared?", answer: "They use different kinds of measure, such as grams and millilitres. Check that the units match what is printed on the packs." },
	],
	seoDescription: "Compare the price of up to eight packs per 100 g, kg, oz, lb, litre or piece. Mixes metric and US units, counts multipacks and shows the cheapest one.",
};
