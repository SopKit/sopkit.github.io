import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Divide milliamps by 1,000 to get amps, and multiply amps by 1,000 to get milliamps. 500 mA is 0.5 A. The page also covers nanoamps, microamps and kiloamps, which follow the same steps of a thousand.

## Where the decimal point goes wrong

The sum is easy. The slip is almost always the prefix, so it helps to know the size of a few real currents.

- 0.004 to 0.02 A is a 4 to 20 mA sensor loop.
- 0.03 A is 30 mA, the trip level of a common household residual-current device.
- 0.5 A is 500 mA, the limit of a standard USB 2.0 port.
- 13 A is the largest fuse a British plug takes, or 13,000 mA.

If your answer puts a sensor at 4 A or a kettle at 13 mA, a prefix has moved by three places. The same goes for a multimeter: 250 on the µA range is 0.25 mA, not 250 mA.

## mA and mAh are not the same thing

mA is how fast charge flows. mAh, printed on batteries, is how much charge there is. A device that draws 200 mA empties a 1,000 mAh cell in about 5 hours in theory, because 1,000 ÷ 200 = 5. This page converts the first kind only.

## Amps to watts

That needs the voltage. For direct current, watts are volts times amps, so 0.5 A at 5 V is 2.5 W and 0.5 A at 12 V is 6 W. No converter can go from amps to watts without it.`,
	features: [
		"Converts between nA, µA, mA, A and kA",
		"All five values visible at once, which makes a misplaced prefix easy to spot",
		"Takes values such as 1.5e-6 straight from a datasheet",
		"Results are exact: only the decimal point moves",
		"Copy number gives plain digits for a spreadsheet or a simulator",
	],
	howToUse: {
		name: "How to convert milliamps to amps",
		steps: [
			{ name: "Enter the current", text: "Type it in Value, for example 30." },
			{ name: "Check the prefix", text: "Leave From on Milliampere, or change it to the unit on your meter or datasheet." },
			{ name: "Read the result", text: "To starts on Ampere. The list on the page shows the other prefixes." },
		],
	},
	faqs: [
		{ question: "How many amps is 500 mA?", answer: "0.5 A. Move the decimal point three places to the left." },
		{ question: "How many milliamps are in 1 amp?", answer: "1,000 mA, or 1,000,000 µA." },
		{ question: "Is µA smaller than mA?", answer: "Yes, a thousand times smaller. 1,000 µA make 1 mA." },
		{ question: "Can I convert mAh to mA?", answer: "Only if you know the time. Divide the capacity by the hours of use: 2,000 mAh drained in 4 hours is an average of 500 mA." },
		{ question: "Is a higher-amp charger dangerous for my device?", answer: "The amp rating is what the charger can supply at most, and a device draws what it needs. The voltage is what has to match." },
	],
	seoDescription: "Convert mA to A, or µA to mA, by three decimal places at a time. Shows nA, µA, mA, A and kA together and explains why mAh and watts are different.",
};
