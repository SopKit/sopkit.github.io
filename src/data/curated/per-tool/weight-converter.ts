import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `One kilogram is about 2.2046 pounds, so 70 kg is 154.3 lb. Going the other way, one pound is 0.45359237 kg by definition. Type a weight once and this page shows it in thirteen units, from micrograms to tons, with stone, pounds and ounces spelled out on a line of their own.

## Baby weights and body weights

Scales show 3.49 kg and relatives ask for pounds and ounces. Set From to Pound and type the weight the way it is said, 7 lb 11 oz, and the kilogram line reads 3.486991344375. Set Rounding to 2 decimals and it becomes 3.49.

It works in the other direction as well. Enter 70 with From on Kilogram and the first row of the list says 11 st 5.18 oz. A stone is 14 lb and is still how many people in Britain and Ireland give their weight.

A decimal is not ounces. 7.5 lb is 7 lb 8 oz, because half of 16 ounces is 8.

## Suitcases

A 23 kg limit is 50.7 lb, and 32 kg is 70.5 lb. Airlines often print these as 50 lb and 70 lb. The rounded pound figure is the lower one: 50 lb is 22.68 kg, so a bag at 50 lb is inside a 23 kg limit, while a bag at 23 kg is a little over 50 lb.

## Three different tons

- Tonne, or metric ton: 1,000 kg.
- US ton, also called a short ton: 2,000 lb, which is 907.18474 kg.
- UK ton, also called a long ton: 2,240 lb, which is 1,016.0469088 kg.

On a freight quote the gap between the smallest and the largest is about 109 kg per ton, so ask which one is meant.

## Gold is not weighed in kitchen ounces

Precious metals are priced per troy ounce, 31.1034768 g. The everyday ounce is 28.349523125 g. Ten troy ounces of silver are therefore 10.97 ordinary ounces on a kitchen scale. Pick Troy ounce for bullion and Ounce for food and mail. Gems have their own unit, the carat, which is 0.2 g.

## Quintal

A quintal is 100 kg. India quotes its crop support prices per quintal, so dividing the price by 100 gives the rate per kilogram.`,
	features: [
		"Thirteen units, including stone, quintal, troy ounce, carat and three kinds of ton",
		"Reads weights typed as 7 lb 11 oz or 11 st 6 lb",
		"Adds a stone, pounds and ounces line to any weight that splits into them",
		"Lists common kilogram, pound, ounce and stone values in a small table",
		"Built on the 1959 definition of the pound, 0.45359237 kg, without a rounded factor",
	],
	howToUse: {
		name: "How to convert kg to lb or lb to kg",
		steps: [
			{ name: "Enter the weight", text: "Type a number in Value. For a baby or body weight in pounds or stone, type it with its units." },
			{ name: "Set the units", text: "From starts on Kilogram and To on Pound. The button between them swaps the two." },
			{ name: "Set the rounding", text: "Two decimals suit a bathroom scale. Automatic keeps about seven digits." },
			{ name: "Use the table", text: "Common values lists everyday weights for the two units you chose." },
		],
	},
	faqs: [
		{ question: "How many pounds are in a kilogram?", answer: "About 2.204623. For a quick guess, double the kilograms and add a tenth of the result: 70 kg gives 140 + 14 = 154 lb." },
		{ question: "What is 7 lb 11 oz in kg?", answer: "3.487 kg, or 3,487 g. That is 123 ounces at 28.349523125 g each." },
		{ question: "How do I convert kg to stone?", answer: "Divide by 6.35029318. For 70 kg that is 11.02 stone, which the page also writes as 11 st 5.18 oz." },
		{ question: "How many grams are in an ounce?", answer: "28.35 g for food and mail. A troy ounce of gold or silver is heavier, 31.10 g." },
		{ question: "Can it convert grams to cups or milliliters?", answer: "No. Cups measure volume, and the weight of a cup depends on what is in it. A cup of flour weighs far less than a cup of water." },
		{ question: "Is weight the same as mass?", answer: "In daily use, yes, and the units here measure mass. In physics, weight is a force in newtons: the mass in kilograms times 9.80665 under standard gravity." },
	],
	seoDescription: "Convert kg to lb, lb to kg, stone, ounces, grams and tons. Reads 7 lb 11 oz as typed, and keeps troy ounces and US, UK and metric tons apart.",
};
