import { constructPageMetadata } from "@/seo/metadata";
import type { Metadata } from "next";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { getToolById } from "@/lib/tools";
import { UNIT_CONVERTER_GROUPS } from "@/data/unit-converter-groups";

export const metadata: Metadata = constructPageMetadata({
	title: "Unit Converters — Length, Pressure, Energy | SopKit",
	description: "Pick a converter by what you measure: length, weight, pressure, energy, torque, data size and more. With exact factors and the units people mix up.",
	pathname: "/unit-converters",
});

const groups = UNIT_CONVERTER_GROUPS.map((group) => ({
	heading: group.heading,
	blurb: group.blurb,
	tools: group.toolIds.flatMap((id) => getToolById(id) ?? []),
}));

export default function UnitConvertersHub() {
	return (
		<HubPage
			title="Unit Converters"
			description="Find the converter for what you are measuring, from room sizes and tire pressure to torque, file sizes and CSS pixels."
			route="/unit-converters"
			tools={groups.flatMap((group) => group.tools)}
			groups={groups}
			badge="Unit converters"
			guideTitle="Before you trust a converted number"
			guidePoints={[
				"Read the unit on the label letter by letter. MB and Mb differ by eight times, and mW and MW by a billion.",
				"Round once, at the end. Rounding each step of a longer calculation adds up.",
				"Keep about as many digits as you measured. A tape read to the nearest millimeter does not turn into seven decimals of an inch.",
				"For US and UK recipes and fuel figures, find out which gallon, pint or cup is meant. The British ones are larger.",
			]}
			faqs={[
				{ question: "Which conversion factors are exact?", answer: "The ones fixed by definition: 1 inch is 25.4 mm, 1 pound is 0.45359237 kg, 1 US gallon is 3.785411784 L and 1 kWh is 3.6 MJ. Going the other way usually gives decimals that never end, so those results are rounded." },
				{ question: "Why can I not convert kilograms to liters?", answer: "One is mass and the other is volume, and the link between them is density. A liter of water is about 1 kg, a liter of cooking oil about 0.92 kg, and a liter of flour far less." },
				{ question: "Why does temperature need more than a multiplication?", answer: "Celsius and Fahrenheit start from different zeros. Multiply Celsius by 9/5 and then add 32. For a difference between two temperatures, leave out the 32." },
			]}
		>
			<HubProse title="Pairs that sound alike">
				<HubParagraph>
					Energy and power are the most common mix-up. Kilowatt-hours, calories and BTU count an amount of energy, so
					they belong in the energy converter. Watts and horsepower say how fast it is used, so they go in the power
					converter. An air conditioner sold as 12,000 BTU is rated in BTU per hour, which makes it a power question:
					about 3.5 kW of cooling.
				</HubParagraph>
				<HubParagraph>
					A foot-pound can be torque or energy. For a wrench setting or a bolt table, open the torque converter, where
					1 lbf·ft is about 1.356 N·m. For the work done by a falling weight, use the energy converter. The number is
					the same, and the meaning is not.
				</HubParagraph>
				<HubParagraph>
					Pressure and flow both appear on pumps and compressors. Bar, psi and kPa are pressure. Liters or gallons per
					minute are flow. One cannot be converted into the other, and a pump needs enough of both.
				</HubParagraph>
				<HubParagraph>
					A file has a size and a connection has a speed. The data size converter handles the two together, because the
					useful answer is usually how long the download takes.
				</HubParagraph>
			</HubProse>
			<HubProse title="Areas and volumes do not use the length factor">
				<HubParagraph>
					One foot is 0.3048 m, but one square foot is 0.3048 × 0.3048 = 0.09290304 m², and one cubic foot is about
					0.0283 m³. Converting a floor area with the length factor makes a 200 square foot room look like 61 m² instead
					of 18.6 m². Use the area or volume converter whenever the unit has a small 2 or 3 in it.
				</HubParagraph>
				<HubParagraph>
					Fuel economy goes further off the usual path, because miles per gallon and liters per 100 km run in opposite
					directions. Divide 235.2 by US mpg to get L/100 km: 30 mpg is 7.84, and 60 mpg is half of that. A British mpg
					figure uses a gallon of 4.54609 L, about 20% larger than the American one.
				</HubParagraph>
			</HubProse>
			<HubProse title="One page or a separate converter">
				<HubParagraph>
					The general unit converter is enough for a single everyday figure. The separate pages go further. The length
					converter reads heights such as 5&apos;11&quot; and fractions of an inch, the angle converter gives multiples of π
					and degrees with minutes and seconds, the pace converter takes minutes and seconds, and the number base
					converter shows how a value sits in 8 to 64 bits.
				</HubParagraph>
			</HubProse>
		</HubPage>
	);
}
