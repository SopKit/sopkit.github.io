import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `One mechanical horsepower is 745.7 watts, so multiply hp by 0.7457 to get kW and divide kW by the same number to get hp. A 100 kW motor makes 134.1 hp. The catch is that horsepower has several definitions, and this page lists four of them.

## Which horsepower is on the label?

- Mechanical hp, 745.7 W: car specifications in the United States and Britain, pumps, engines.
- Metric hp, 735.5 W: written PS in Germany, ch in France and cv in Spain and Italy.
- Electric hp, exactly 746 W: nameplates of electric motors in North America.
- Boiler hp, about 9,809.5 W: the heat output of steam boilers, thirteen times the others.

A car sold in Europe with 150 PS has 110.3 kW, which is 147.9 mechanical hp. The engine did not lose power crossing the sea. Only the unit changed.

## Air conditioners

Cooling is rated in BTU per hour or in tons. One ton of refrigeration is 12,000 BTU/h, or 3.517 kW. A 1.5 ton unit is 18,000 BTU/h, which is 5.28 kW of heat moved out of the room.

That is not what it takes from the socket. An air conditioner moves more heat than the electricity it uses, so for the running cost look at the input power in watts on its label.

Shops often write BTU and leave out "per hour". For cooling and heating equipment, read it as BTU/h.

## Watts are a rate

A 1,500 W heater uses 1.5 kWh in one hour and 3 kWh in two. If your figure ends in kWh, it is energy and belongs in the energy converter.

A motor rated 1 hp gives 1 hp at the shaft and draws more than 746 W, because some of the input turns into heat. To size a cable or an inverter, use the input current or watts on the nameplate, not a conversion of the hp.`,
	features: [
		"Mechanical, metric, electric and boiler horsepower as four separate units",
		"Air conditioner sizes: BTU per hour, tons of refrigeration and kW",
		"mW, W, kW, MW and GW for everything from sensors to power stations",
		"kcal/h and foot-pounds per second for older heating and engineering tables",
		"Common values change with the unit: engine sizes for hp, cooling sizes for BTU/h",
	],
	howToUse: {
		name: "How to convert hp to kW",
		steps: [
			{ name: "Find the rating", text: "Read the number and its unit from the spec sheet. PS, ch and cv all mean metric horsepower." },
			{ name: "Type it in Value", text: "From starts on Mechanical horsepower. Change it if your label uses another kind." },
			{ name: "Read kW", text: "To starts on Kilowatt. The list beside it has the remaining units." },
		],
	},
	faqs: [
		{ question: "How many watts are in 1 hp?", answer: "745.7 W for mechanical horsepower, 735.5 W for metric and 746 W for electric." },
		{ question: "Is PS the same as hp?", answer: "Nearly. 1 PS is 0.986 mechanical hp, so 200 PS is 197 hp." },
		{ question: "How many kW is a 1.5 ton air conditioner?", answer: "5.28 kW of cooling. Its electricity use is lower and is printed separately on the label." },
		{ question: "How do I convert kW to kWh?", answer: "Multiply by the hours of use. 2 kW for 3 hours is 6 kWh." },
		{ question: "Can this page convert kVA to kW?", answer: "No. That needs the power factor of the load: kW = kVA × power factor." },
	],
	seoDescription: "Convert hp to kW, watts, PS and BTU/h. Lists mechanical, metric, electric and boiler horsepower separately, plus air conditioner tons in kW of cooling.",
};
