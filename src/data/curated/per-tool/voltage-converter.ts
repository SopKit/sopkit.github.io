import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This page changes the way a voltage is written: 500 mV is 0.5 V, and 11 kV is 11,000 V. It does not change the voltage itself. To run a 120 V appliance from a 230 V socket you need a transformer or a device rated for both, and no calculation replaces that.

## Moving the decimal point

Each step from microvolt to millivolt, volt, kilovolt and megavolt is a factor of 1,000, so the point moves three places. Millivolts to volts is a division: 3,700 mV on a phone battery report is 3.7 V.

Mind the capital. mV is a thousandth of a volt and MV is a million volts, a billion times apart.

## Where each size turns up

- Microvolts: thermocouples, audio pickups and signals from the skin.
- Millivolts: sensor outputs, current shunts, battery cells on a multimeter.
- Volts: batteries, chargers and wall sockets.
- Kilovolts: street and long-distance power lines.

A shunt marked 75 mV gives 0.075 V at full current. A meter on its 20 V range would show that as 0.07 or 0.08, so switch to the mV range and read it directly.

## Questions this page cannot answer

Volts to amps or watts needs a second figure. With the current, watts are volts times amps. With the resistance, amps are volts divided by ohms.

Mains voltages are RMS values. A 230 V supply peaks at about 325 V, because the peak of a sine wave is 1.414 times its RMS value. Converting units leaves an RMS figure RMS and a peak figure peak.`,
	features: [
		"µV, mV, V, kV and MV from one number",
		"Results are exact at any size, since every step is a thousand",
		"Table of familiar values, from a 0.7 V diode drop to a 400 kV line",
		"Takes datasheet notation such as 5e-6",
	],
	howToUse: {
		name: "How to convert millivolts to volts",
		steps: [
			{ name: "Type the reading", text: "Enter it in Value. From starts on Millivolt." },
			{ name: "Read the volts", text: "The large figure is in Volt unless you change To." },
			{ name: "Swap if needed", text: "Press the button between the lists to go from volts to millivolts." },
		],
	},
	faqs: [
		{ question: "How many volts is 500 mV?", answer: "0.5 V. Divide millivolts by 1,000." },
		{ question: "How many volts are in 1 kV?", answer: "1,000 V." },
		{ question: "Will this let me use a 110 V device on 220 V?", answer: "No. That takes a hardware converter or transformer. First check the label of the device: if it says 100-240 V, it accepts both and only the plug shape matters." },
		{ question: "Can I convert volts to watts?", answer: "Only if you know the current. 12 V at 2 A is 24 W." },
	],
	seoDescription: "Convert mV to V, V to kV and µV to mV. A unit converter for readings and datasheets: it cannot turn 110 V into 220 V, which takes a transformer.",
};
