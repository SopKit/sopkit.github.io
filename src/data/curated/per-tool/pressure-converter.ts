import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Divide PSI by 14.50377 to get bar, or multiply bar by the same number to get PSI. A tire at 32 psi is at about 2.21 bar, 220.6 kPa or 2.25 kgf/cm². The converter covers eleven pressure units and shows a reading in all of them side by side.

## Tires and air compressors

Pump gauges mix units: psi, bar, kPa and kg/cm² (the last one is listed here as kgf/cm²). For a placard that says 2.4 bar, the pump should read 34.8 psi.

A tire gauge starts from zero in open air. It shows pressure above the atmosphere, which engineers call gauge pressure. Converting the unit does not change that. If a formula asks for absolute pressure, add the atmosphere yourself, about 1.013 bar or 14.7 psi at sea level.

## Blood pressure in kilopascals

Monitors show millimeters of mercury, and some have a kPa setting as well. The usual example of 120 over 80 mmHg comes out as 16.0 over 10.7 kPa. The page prints 15.9986864898 and 10.6657909932, which is far more detail than any cuff can measure, so set Rounding to 1 decimal.

## Weather maps and altimeters

The standard atmosphere is 1,013.25 hPa. That is also 1 atm, 101,325 Pa and 29.92 inHg, the standard altimeter setting in American aviation. Hectopascal and millibar are two names for one unit, so an old millibar chart needs no conversion.

## Three units that look alike

- 1 bar is 100,000 Pa, a round number chosen for convenience.
- 1 atm is 101,325 Pa, about 1.3% more.
- 1 kgf/cm² is 98,066.5 Pa, about 2% less than a bar.

For a bicycle tire you can treat the three as equal. For a pressure test you cannot.

mmHg and Torr are closer still. They differ by about one part in seven million, because one is defined by the weight of mercury and the other as 1/760 of an atmosphere. On this page they differ in the seventh digit at most.

## Where the PSI factor comes from

A pound per square inch is the weight of 0.45359237 kg under standard gravity, 9.80665 m/s², spread over a square of 0.0254 m. That gives 6,894.757 Pa. The page works from those three numbers and does not start from a rounded factor.`,
	features: [
		"Pa, hPa (millibar), kPa, MPa, bar, psi, atm, mmHg, Torr, inHg and kgf/cm²",
		"Every unit shown together, so one gauge reading answers several labels",
		"PSI built from the pound, standard gravity and the inch, not from a rounded constant",
		"Rounding menu, useful for cutting blood pressure or tire values to one decimal",
		"Shows the definition of both units under the result",
	],
	howToUse: {
		name: "How to convert a pressure reading",
		steps: [
			{ name: "Enter the reading", text: "Type the number from the gauge or the label into Value." },
			{ name: "Choose its unit", text: "Set From to the unit printed beside the number. kg/cm² on a gauge is Kilogram-force per cm² here." },
			{ name: "Choose the unit you need", text: "Set To, or read the value straight from the list under In every unit." },
			{ name: "Trim the decimals", text: "Set Rounding to 1 decimal for tires and blood pressure." },
		],
	},
	faqs: [
		{ question: "How many PSI are in 1 bar?", answer: "About 14.50377. A quick estimate is to multiply bar by 14.5." },
		{ question: "Is 1 bar the same as atmospheric pressure?", answer: "Nearly. Standard atmospheric pressure is 1.01325 bar, so the atmosphere is about 1.3% higher." },
		{ question: "What is 32 psi in bar and kPa?", answer: "About 2.206 bar, or 220.6 kPa." },
		{ question: "Is kg/cm² the same as bar?", answer: "Close, but not the same. 1 kgf/cm² is 0.980665 bar, so a 7 kg/cm² compressor is at about 6.86 bar." },
		{ question: "How do I change mmHg to kPa?", answer: "Multiply by 0.133322. 120 mmHg is 16.0 kPa." },
		{ question: "Does the converter turn gauge pressure into absolute pressure?", answer: "No. It changes the unit only. Add the local atmospheric pressure, about 14.7 psi at sea level, to a gauge reading if you need the absolute value." },
	],
	seoDescription: "Convert psi, bar, kPa, MPa, atm, mmHg, inHg and kgf/cm² together. 32 psi is 2.21 bar. Changes the unit only: gauge readings stay gauge readings.",
};
