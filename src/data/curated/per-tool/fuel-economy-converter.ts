import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `30 US MPG is 7.84 L/100 km, 36.03 UK MPG or 12.75 km per litre. Type a figure, pick its unit and press Convert to every unit to see all the others at once.

## US and UK MPG are not the same

A US gallon is 3.785 litres and an imperial gallon is 4.546, about a fifth more. The same car therefore gets 20% more miles to the gallon in a British brochure than in an American one. Going from US to UK, multiply by 1.201. Going back, multiply by 0.833. If a second-hand car seems oddly thrifty, check which gallon the seller means.

## The scale that runs backwards

MPG and km per litre count distance per fuel, so more is better. L/100 km counts fuel per distance, so less is better. That is why you cannot convert with a plain factor. You divide:

- 235.215 ÷ US MPG = L/100 km, and 235.215 ÷ L/100 km = US MPG
- 282.481 ÷ UK MPG = L/100 km, and the other way round
- 100 ÷ km per litre = L/100 km

At 10 L/100 km that makes 23.52 US MPG and 28.25 UK MPG. An easy point to remember: 15.34 is the number that reads the same in L/100 km and US MPG.

## What MPG hides

Going from 10 to 20 MPG sounds like the smaller step next to going from 20 to 40. In fuel it is the bigger one. Over 100 miles, 10 MPG takes 10 gallons and 20 MPG takes 5, so you save 5. From 20 to 40 the need drops from 5 to 2.5, and you save 2.5. Gallons per 100 miles, which US window stickers also print, makes this visible, and it is one of the units in the list.

To turn the result into money, multiply L/100 km by your distance in hundreds of kilometres and by the price per litre. At 7.84 a trip of 400 km uses 31.4 litres.

## Comparing cars from different countries

Converting a figure changes its unit, not the way it was measured. Europe tests cars on one cycle and the United States on another, and the American result is usually less flattering. A converted European figure is not what the same car would get on a US sticker. Electric cars are rated per kWh and cannot be entered here.`,
	features: [
		"One entry gives all six units: US MPG, UK MPG, L/100 km, km per litre, miles per litre, gallons per 100 miles",
		"Uses the exact legal sizes of the US and the imperial gallon",
		"Handles the inverted L/100 km scale, where a lower number is better",
		"Shows up to three decimals",
		"Copy button for the whole list",
	],
	howToUse: {
		name: "How to convert fuel economy",
		steps: [
			{ name: "Type the figure", text: "Enter it in Fuel economy." },
			{ name: "Pick the unit", text: "Under Unit, take care to choose MPG (US) or MPG (UK, imperial)." },
			{ name: "Convert", text: "Press Convert to every unit and read the line you need." },
		],
	},
	faqs: [
		{ question: "What is 5 L/100 km in MPG?", answer: "47.04 US MPG or 56.50 UK MPG." },
		{ question: "How do I convert MPG to L/100 km?", answer: "Divide 235.215 by US MPG, or 282.481 by UK MPG. For 40 US MPG that is 5.88 L/100 km." },
		{ question: "How do I convert km per litre to MPG?", answer: "Multiply by 2.352 for US MPG or 2.825 for UK MPG. A car that does 20 km per litre gets 47.04 US MPG." },
		{ question: "Which MPG does my car show?", answer: "Cars sold in the UK normally use the imperial gallon and cars sold in the US the US one. The display settings often offer both." },
		{ question: "Is a higher or a lower L/100 km better?", answer: "Lower. It is the fuel needed to drive 100 km, so 5 beats 7." },
	],
	seoDescription: "Convert US MPG, UK MPG, L/100 km and km per litre in one step. Shows all units together and explains why US and imperial MPG differ by 20%.",
};
