import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `One square meter is 10.7639 square feet, so 1,000 sq ft is 92.9 m². One acre is 43,560 sq ft, 4,046.86 m² or 0.4047 hectare. The converter shows an area in fifteen units at once and has a separate box for land measured in bigha or katha, whose size depends on the state.

## Rooms and flats

Multiply the sides first, then convert. A room of 12 by 15 feet is 180 sq ft, and that is 16.72 m² or 20 square yards. In India the square yard is also called a gaj, so a 200 gaj plot is 1,800 sq ft.

The usual error is to convert with the length factor. Dividing 180 by 3.28 gives 54.9, more than three times too much. The factor for area is 3.28 squared, which is 10.76.

## Units that are a fixed part of an acre

These mean the same wherever the acre is the reference:

- Cent, called a decimal or dismil in the east: 1/100 acre, 435.6 sq ft. A 5 cent plot is 2,178 sq ft.
- Guntha or gunta: 1/40 acre, 1,089 sq ft. The land department's own glossary adds that the local definition may vary.
- Kanal in Haryana: 605 square yards, with 8 to the acre.

## Bigha and katha are not one size

This is where money gets lost. The same word covers very different areas:

- Bigha in Assam: 14,400 sq ft, divided into 5 katha of 2,880 sq ft.
- Bigha in the land rules of Rajasthan: 5/8 of an acre, 27,225 sq ft. That is nearly twice the Assam figure.
- Katha around Patna: about 1,361 sq ft. The Bihar government says it changes from region to region inside the state.

The Assam and Rajasthan bigha are in the unit list. For any other place, ask the local revenue office or read the size off the deed, then use the box called Bigha, katha or another local unit. Enter how many you have and the square feet in one. Two bigha of 27,225 sq ft come to 1.25 acres. If a seller cannot say how large the bigha is, ask for the area in square meters or hectares.

## Fields

A hectare is a square 100 meters on a side, equal to 2.471 acres. Land records in many Indian states are kept in hectares, while older deeds use acres or a local unit.

## Survey acres

Until the end of 2022, American acres were tied to the US survey foot. Such an acre is about 0.016 m² larger than the one here, which changes nothing for a house plot.`,
	features: [
		"Square feet, square meters, square yards, acres, hectares, square miles and more",
		"Cent, guntha, kanal and the Assam and Rajasthan bigha in the same list",
		"Separate box for a local unit: type its size in square feet and get acres, hectares, cents and gunthas",
		"States the definition behind each land unit under the result",
		"Table of common plot and flat sizes",
		"Acre taken as 43,560 international square feet, 4,046.8564224 m²",
	],
	howToUse: {
		name: "How to convert land or floor area",
		steps: [
			{ name: "Enter the area", text: "Type it in Value. For a room, multiply length by width first." },
			{ name: "Pick From and To", text: "They start on Square foot and Square meter. Acres, hectares and Indian units are further down the list." },
			{ name: "For bigha or katha", text: "Go to the box under the table. Fill in How many and Square feet in one with the size used where the land is." },
			{ name: "Check against the deed", text: "Compare the square meter figure with the one on the land record before you agree a price." },
		],
	},
	faqs: [
		{ question: "How many square feet are in a square meter?", answer: "10.7639. A 100 m² flat is 1,076 sq ft." },
		{ question: "How many bigha make an acre?", answer: "It depends on the state. With the Assam bigha of 14,400 sq ft it is 3.025, and with the Rajasthan bigha of 5/8 acre it is 1.6." },
		{ question: "What is 1 cent of land in square feet?", answer: "435.6 sq ft, or 40.47 m². One hundred cents make an acre." },
		{ question: "How many gunthas are in an acre?", answer: "40, at 1,089 sq ft each. Check local papers, since the land department notes that the definition may vary." },
		{ question: "How many acres are in a hectare?", answer: "About 2.471. One acre is 0.4047 hectare." },
		{ question: "Can I use the result in a sale deed?", answer: "Use it to check figures, not to replace them. The area that counts is the one in the state land record or a licensed survey." },
	],
	seoDescription: "Convert sq ft to m², acres, hectares, cents and gunthas. Bigha and katha differ by state, so a separate box takes the local size in square feet.",
};
