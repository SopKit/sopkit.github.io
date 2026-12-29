import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Multiply newton meters by 0.7376 to get pound-feet, and pound-feet by 1.3558 to get newton meters. A wheel nut setting of 100 N·m is 73.8 lbf·ft. The page converts tightening and motor torque between eight units. It has nothing to do with the torque converter inside an automatic gearbox.

## Setting a wrench from a manual

Suppose the manual says 80 ft-lb and the wrench is marked in N·m. Enter 80, set From to Pound-foot, and the answer is 108.5 N·m. Set Rounding to Whole number, because a click wrench is not marked finely enough for more.

ft-lb, lb-ft and lbf·ft all mean the same setting. This page uses lbf·ft, the form in standards documents.

## Inch-pounds: the mistake that breaks bolts

One pound-foot is 12 pound-inches. An 80 in-lb setting is only 6.67 ft-lb, or 9 N·m. Tighten that bolt to 80 ft-lb and it gets twelve times the intended torque. Small fasteners, such as valve covers and bicycle stems, are often given in in-lb or N·m, so read the unit letter by letter before you pull.

## kg-cm on servos and small motors

Hobby servos and gear motors are sold in kg-cm. 10 kgf·cm is 0.98 N·m, or about 139 ozf·in. The figure is the force the arm can hold at one centimeter from the shaft. At 2 cm it holds half as much.

Older Japanese and Indian workshop manuals use kg-m, which is 9.80665 N·m. 10 kgf·m is 98 N·m.

## From torque to power

Torque alone does not say how strong an engine is. Power in kW is torque in N·m times rpm, divided by 9,549. An engine giving 200 N·m at 3,000 rpm makes 62.8 kW at that speed.

## What the number does not cover

A torque value assumes the thread condition named in the manual, usually clean and dry unless it says oiled. Converting the unit does not correct for grease, a worn bolt or an extension fitted to the end of the wrench.`,
	features: [
		"N·m, N·cm, kN·m, lbf·ft, lbf·in, ozf·in, kgf·m and kgf·cm",
		"Inch-pounds and foot-pounds shown on adjacent rows, twelve times apart",
		"Table of common wrench settings for the pair of units you choose",
		"Factors built from the pound, the inch and standard gravity",
		"Whole number rounding for wrenches with a coarse scale",
	],
	howToUse: {
		name: "How to convert N·m to ft-lb",
		steps: [
			{ name: "Enter the setting", text: "Type the torque from the manual or datasheet in Value." },
			{ name: "Match the unit", text: "ft-lb is Pound-foot here, in-lb is Pound-inch, and kg-cm is Kilogram-force centimeter." },
			{ name: "Pick the scale on your wrench", text: "Set To, or press the swap button if the two are the wrong way round." },
			{ name: "Round it", text: "Choose Whole number or 1 decimal in Rounding." },
		],
	},
	faqs: [
		{ question: "What is 100 Nm in ft-lb?", answer: "73.76 lbf·ft." },
		{ question: "Is ft-lb the same as lb-ft?", answer: "For a wrench setting, yes. Some engineers keep lb-ft for torque and ft-lb for energy, but the number is the same." },
		{ question: "How do I change in-lb to ft-lb?", answer: "Divide by 12. 120 in-lb is 10 ft-lb." },
		{ question: "How many N·m is 1 kg-m?", answer: "9.80665 N·m, the pull of gravity on one kilogram held one meter out." },
		{ question: "How many kg-cm is 1 N·m?", answer: "About 10.2 kgf·cm." },
		{ question: "Does this explain the torque converter in my car?", answer: "No. That is a fluid coupling between the engine and an automatic gearbox. This page converts units of torque." },
	],
	seoDescription: "Convert N·m to ft-lb, in-lb, kg-cm and kg-m for wrench settings, servos and motors. 100 N·m is 73.8 ft-lb. Not about automatic gearbox parts.",
};
