import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A US gallon holds 3.785411784 liters and a British gallon holds 4.54609 liters, so the first thing to settle is whose gallon it is. This converter lists both, along with cups, spoons, pints, fluid ounces, cubic feet and the metric units, nineteen in all.

## Four sizes of cup

A recipe that says "1 cup" can mean any of these:

- US cup: 236.6 mL, half a US pint. This is what American measuring cups are made to.
- US label cup: 240 mL. Food labels in the United States use this rounded figure for serving sizes.
- Metric cup: 250 mL, common in Australia and Canada.
- A mug from the shelf, which can be anything.

The converter has the first and the third. Take 2 1/2 US cups of milk: type 2 1/2, set From to US cup, and the result is 591.47 mL. The same amount is 2.37 metric cups. A few percent matters in baking and hardly at all in soup.

## American and British pints

A US pint is 16 US fluid ounces, 473 mL. A British pint is 20 British fluid ounces, 568 mL. The ounces differ too, and in the other direction: the US one is 29.57 mL and the British one 28.41 mL. A British pint of beer is therefore 1.2 US pints, not 1.25.

Fluid ounces measure volume. Ounces without the word fluid measure weight. They agree roughly for water and for nothing else you can count on.

## Fuel, tanks and barrels

A 60 liter car tank takes 15.85 US gallons or 13.2 British ones. A barrel of crude oil is 42 US gallons, or 158.99 liters.

## Medicine and engines: cc and mL

One cubic centimeter is one milliliter. A 5 cc syringe holds 5 mL and a 1,500 cc engine displaces 1.5 liters. If a dose is given in teaspoons, use the marked syringe or cup that came with the medicine, because table spoons vary.

## Concrete and soil

American suppliers sell by the cubic yard, which is 27 cubic feet or 0.7646 m³. An order of 5 cubic yards is 3.82 m³.`,
	features: [
		"US and imperial gallons, pints and fluid ounces as separate units",
		"US cup of 236.6 mL and metric cup of 250 mL side by side",
		"Reads recipe fractions such as 3/4 and 2 1/2",
		"Cubic centimeters, cubic yards and oil barrels for medicine, building and energy figures",
		"Common values for cups, gallons and milliliters",
		"All sizes derived from two legal definitions: 231 cubic inches and 4.54609 liters",
	],
	howToUse: {
		name: "How to convert liters, gallons and cups",
		steps: [
			{ name: "Enter the amount", text: "Numbers and fractions both work in Value." },
			{ name: "Choose the exact unit", text: "In From, check the country in front of the name: US gallon or Imperial gallon, US cup or Metric cup." },
			{ name: "Choose the target", text: "Set To, or select a row under In every unit." },
			{ name: "Round for the kitchen", text: "Set Rounding to Whole number when the target is milliliters." },
		],
	},
	faqs: [
		{ question: "How many liters are in a gallon?", answer: "3.785 in a US gallon and 4.546 in a British one. The British gallon is about 20% larger." },
		{ question: "How many mL are in a cup?", answer: "236.6 mL for a US measuring cup, 250 mL for a metric cup, and 240 mL on US nutrition labels." },
		{ question: "How many cups are in half a liter?", answer: "2.11 US cups, or exactly 2 metric cups." },
		{ question: "Is a cc the same as an mL?", answer: "Yes. A cubic centimeter and a milliliter are the same volume." },
		{ question: "How many tablespoons are in a US cup?", answer: "16. A US tablespoon is 14.79 mL and three teaspoons make one." },
		{ question: "Can I turn milliliters into grams?", answer: "Only with the density. For water, 1 mL weighs about 1 g. Oil is lighter, and honey is a good deal heavier." },
	],
	seoDescription: "Convert liters to gallons, cups to mL, pints and fluid ounces. US and British sizes are listed apart, and fractions such as 2 1/2 cups can be typed.",
};
