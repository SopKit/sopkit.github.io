import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Divide ppm by 10,000 to get percent: 500 ppm is 0.05%. One percent is 10,000 parts per million, because a percent is one part in a hundred and a million is ten thousand times that. The page also covers per mille, ppb, ppt and milligrams per liter.

## Two examples from daily life

Outdoor air holds a little over 420 ppm of carbon dioxide, which is 0.042%. A stuffy meeting room at 1,500 ppm is at 0.15%. The change sounds large in ppm and small in percent, though it is the same change.

Tap water with 200 mg/L of dissolved solids is close to 200 ppm, the unit most TDS pens show.

## When mg/L equals ppm, and when it does not

A liter of water weighs about one kilogram, or a million milligrams. So one milligram per liter is one part per million by mass, as long as the liquid is mostly water. For seawater, syrup, oil or a gas that shortcut fails, and you need the density. The converter always uses the dilute-water rule for mg/L.

## By mass, by volume or by count

A ppm figure for a gas usually compares volumes, and one for a solid usually compares masses. The conversion to percent keeps whichever basis you started with. It cannot turn ppm by volume into ppm by mass, because that takes the molar mass of the gas.

## A warning about ppt

Here ppt means parts per trillion. In oceanography and in aquarium hobby texts it can mean parts per thousand, which is a billion times more. For salinity use Per mille instead: 35 ppt of salt in seawater is 35‰, or 3.5%.`,
	features: [
		"Percent, per mille, ppm, ppb, ppt and mg/L together",
		"States the assumption behind mg/L instead of hiding it",
		"Writes very small shares as a power of ten",
		"Exact results, because every step is a power of ten",
		"Accepts fractions, so 1/8 of a percent is 1,250 ppm",
	],
	howToUse: {
		name: "How to convert ppm to percent",
		steps: [
			{ name: "Type the concentration", text: "Enter the number in Value." },
			{ name: "Set what it is in", text: "From starts on parts per million. Change it to mg/L, ppb or percent if needed." },
			{ name: "Read the other forms", text: "To sets the large result, and In every unit has the rest." },
		],
	},
	faqs: [
		{ question: "How many ppm is 1%?", answer: "10,000 ppm." },
		{ question: "Is 1 ppm the same as 1 mg/L?", answer: "In dilute water solutions, near enough. In other liquids, divide mg/L by the density in kg/L to get ppm by mass." },
		{ question: "How do I convert ppb to ppm?", answer: "Divide by 1,000. 50 ppb is 0.05 ppm." },
		{ question: "How do I convert ppm to mg/m³ for a gas?", answer: "That needs the molar mass, temperature and pressure of the gas, so this page does not do it." },
		{ question: "What does ‰ mean?", answer: "Per mille, parts per thousand. 1‰ is 0.1% or 1,000 ppm." },
	],
	seoDescription: "Convert ppm to percent, ppb, per mille and mg/L. 500 ppm is 0.05%. Explains when mg/L equals ppm and why ppt can mean two different things.",
};
