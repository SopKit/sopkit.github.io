import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Pick what you are measuring, type a number, and read it in every unit of that kind. 5 km comes back as 3.106856 miles, 16,404 ft 2.39 in and nine other lengths. There are eighteen quantities on this one page, from length and weight to data size, fuel economy and pressure.

## How the page is laid out

The first menu, What are you converting?, sets the quantity. The From and To menus then hold only units of that quantity, so you cannot ask for kilograms in miles by accident. The panel headed In every unit repeats the amount in all of them. Select a row there and it becomes the To unit.

## A few that come up often

- Tire pressure: 32 psi is 2.21 bar, or 220.6 kPa.
- Fuel: 30 miles per US gallon is 7.84 L/100 km. The same car is a 36 mpg car in Britain, because the British gallon is larger.
- Broadband: a 100 Mbit/s line delivers at most 12.5 megabytes a second. Choose Data size and convert 100 megabits.
- Disk space: a 500 GB drive holds 465.7 GiB, which is the figure Windows prints with the letters GB.
- Food energy: 500 kcal is 2,092 kJ.

## Fuel economy runs backwards

Miles per gallon and kilometers per liter rise as a car gets thriftier. Liters per 100 km fall. Halving L/100 km doubles mpg: 10 L/100 km is 23.5 US mpg and 5 L/100 km is 47.

## Exact or rounded?

Results come from fractions, not from rounded factors, so there is no stray 0.30000000000000004. A figure marked ≈ has been cut to about seven digits. A figure without the mark is complete. If you need more, set Rounding to 15 digits.

## When another page suits better

This one is for quick single conversions. The separate pages for weight, area, temperature, speed and the rest use the same factors and add notes on the units people mix up, such as the four kinds of horsepower or the state-by-state size of a bigha. Currency is not here, since exchange rates change by the minute and these units do not.`,
	features: [
		"Eighteen quantities: length, weight, temperature, volume, area, speed, time, data, fuel, energy, power, pressure, torque, flow, angle, frequency, voltage and current",
		"From and To lists limited to units that can be converted into each other",
		"The answer appears in every unit of the quantity as you type",
		"Reads fractions, heights such as 5'11\" and weights such as 7 lb 11 oz",
		"Exact and rounded results marked differently",
	],
	howToUse: {
		name: "How to convert any unit",
		steps: [
			{ name: "Choose the quantity", text: "Open What are you converting? and pick, for example, Weight and mass." },
			{ name: "Type the number", text: "Enter it in Value. The answer changes while you type." },
			{ name: "Set From and To", text: "Pick the two units, or press the button between them to switch direction." },
			{ name: "Copy it", text: "Copy number takes the plain digits without commas or the unit." },
		],
	},
	faqs: [
		{ question: "Which units can be converted into each other?", answer: "Only units of the same quantity. Grams to milliliters or watts to kilowatt-hours need a density or a time as well." },
		{ question: "How many miles is 5 km?", answer: "3.106856 miles, usually rounded to 3.1." },
		{ question: "Can it change mpg into L/100 km?", answer: "Yes. Choose Fuel economy. The rule is 235.215 divided by US mpg, or 282.481 divided by British mpg." },
		{ question: "Why does 1 GB differ from 1 GiB?", answer: "A gigabyte is 1,000,000,000 bytes and a gibibyte is 1,073,741,824. Both are in the Data size list." },
		{ question: "Does it work without a connection?", answer: "Once the page has loaded, the conversions need no connection, because the factors are part of the page." },
	],
	seoDescription: "Convert length, weight, temperature, volume, speed, data, fuel economy, pressure and ten more quantities. Every unit of the kind is shown at once.",
};
