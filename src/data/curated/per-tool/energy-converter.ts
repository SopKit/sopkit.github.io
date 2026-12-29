import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Multiply kilocalories by 4.184 to get kilojoules: a 500 kcal meal is 2,092 kJ. The same page turns kilowatt-hours into BTU, joules into foot-pounds and therms into kWh, and lists each amount in eleven units.

## Calorie, calorie, kilocalorie

What a food label calls a Calorie is a kilocalorie, one thousand small calories. Pick Kilocalorie (food Calorie) for anything you eat. Picking Calorie (small) makes the answer a thousand times too low, which is the most common mistake with this conversion.

An intake of 2,000 kcal is 8,368 kJ. In electrical terms that is 2.32 kWh, enough to run a 100 W bulb for about 23 hours.

## Reading electricity and gas bills together

- 1 kWh = 3.6 MJ, by definition, because a watt is a joule per second.
- 1 kWh ≈ 3,412 BTU.
- 1 US therm ≈ 29.3 kWh.

With those you can compare the price of heat from two suppliers. If gas is billed per therm, divide its price by 29.3 and set the result beside the electricity price per kWh. Remember that a boiler loses part of its heat up the flue, so the gas figure is before losses.

An air conditioner rated 12,000 BTU is a different case. That figure means BTU per hour, which is power, not energy. Use a power converter for it.

## Which BTU and which calorie

Both units have several versions that differ by a fraction of a percent. This page uses:

- the thermochemical calorie, 4.184 J. The International Table calorie, used in some steam tables, is 4.1868 J.
- the International Table BTU, 1,055.05585262 J. The thermochemical BTU is about 1,054.35 J.
- the US therm of 105,480,400 J. It is close to 100,000 BTU, but not equal to it.

The difference never shows on a food label or a household bill. It can show in a lab report, so check which one your source used.

## At the smallest end

One electronvolt is 1.602176634 × 10⁻¹⁹ J, fixed by definition since the SI was revised in 2019. Results this small, or as large as 10¹⁵ and up, are printed as a power of ten. Type them the same way, for example 1.6e-19.`,
	features: [
		"J, kJ, MJ, cal, kcal, Wh, kWh, BTU, US therm, foot-pound and electronvolt",
		"Food Calories and small calories listed as separate units",
		"States which calorie and which BTU it uses, with the value in joules",
		"Accepts and prints powers of ten for physics problems",
		"Shows the rate in both directions, such as 1 kcal = 4.184 kJ and 1 kJ ≈ 0.2390057 kcal",
	],
	howToUse: {
		name: "How to convert energy units",
		steps: [
			{ name: "Type the amount", text: "Enter it in Value. 3.6e6 is read as 3,600,000." },
			{ name: "Pick the unit it is in", text: "Set From. For food, use Kilocalorie (food Calorie)." },
			{ name: "Pick the target", text: "Set To, for example Kilojoule or Kilowatt-hour." },
			{ name: "Check the definition", text: "How it is worked out lists the joule value behind both units, so you can compare it with your textbook or bill." },
		],
	},
	faqs: [
		{ question: "How many kJ are in 1 kcal?", answer: "4.184 kJ, using the thermochemical calorie. Some labels round it to 4.2." },
		{ question: "Is a food Calorie the same as a kcal?", answer: "Yes. The Calorie on a food label is a kilocalorie, equal to 1,000 small calories." },
		{ question: "How many BTU are in a kilowatt-hour?", answer: "About 3,412.14 BTU." },
		{ question: "How do I convert therms to kWh?", answer: "Multiply US therms by 29.3. This page uses the US legal value of 105,480,400 J, which gives 29.3001 kWh." },
		{ question: "Can I convert watts to kilowatt-hours here?", answer: "Not directly, because watts are power and kWh are energy. Multiply watts by hours of use and divide by 1,000: a 60 W lamp on for 5 hours uses 0.3 kWh." },
		{ question: "Why does another site give 4.1868 for the calorie?", answer: "That is the International Table calorie. The two differ by 0.07%, so 500 kcal would be 2,093.4 kJ instead of 2,092 kJ." },
	],
	seoDescription: "Convert kcal to kJ, kWh to BTU, therms, joules and foot-pounds in one view. Tells you which calorie and BTU it uses and keeps food Calories apart.",
};
