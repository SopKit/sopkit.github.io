/**
 * Groups for the /unit-converters hub. Pure data, so tests can check that every id
 * is a registry tool. Only indexable converters belong here: a page that is
 * noindexed or redirected must not be linked from a hub.
 */
export interface UnitConverterGroup {
	heading: string;
	blurb: string;
	toolIds: string[];
}

export const UNIT_CONVERTER_GROUPS: UnitConverterGroup[] = [
	{
		heading: "Home, kitchen and travel",
		blurb: "Sizes, weights, temperatures and speeds you meet every day.",
		toolIds: [
			"length-converter",
			"weight-converter",
			"temperature-converter",
			"volume-converter",
			"area-converter",
			"speed-converter",
			"fuel-economy-converter",
		],
	},
	{
		heading: "Running and time",
		blurb: "Pace per kilometer or mile, and spans from nanoseconds to centuries.",
		toolIds: ["pace-converter", "time-unit-converter"],
	},
	{
		heading: "Workshop, energy and physics",
		blurb: "Gauges, motors, bills and coursework.",
		toolIds: [
			"pressure-converter",
			"torque-converter",
			"energy-converter",
			"power-converter",
			"volumetric-flow-rate-converter",
			"angle-converter",
			"frequency-converter",
		],
	},
	{
		heading: "Electrical",
		blurb: "Move between milli, kilo and the base unit without losing a zero.",
		toolIds: ["current-converter", "voltage-converter"],
	},
	{
		heading: "Computing, screens and print",
		blurb: "File sizes, number systems, CSS lengths and paper.",
		toolIds: ["data-size-converter", "number-base-converter", "px-to-rem", "dpi-calculator", "resolution-calculator", "paper-size-converter"],
	},
	{
		heading: "Several quantities on one page",
		blurb: "For a quick one-off conversion of a common unit.",
		toolIds: ["unit-converter"],
	},
];
