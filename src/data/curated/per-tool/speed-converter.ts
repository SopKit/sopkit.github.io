import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Divide km/h by 1.609344 to get mph: a 100 km/h limit is 62.1 mph. Multiply mph by the same number for km/h: 60 mph is 96.6 km/h. Knots, meters per second, feet per second and feet per minute are converted at the same time.

## On the road

5 mph is almost exactly 8 km/h, which gives a trick for driving abroad. Take the mph figure, divide by 5 and multiply by 8: 50 mph becomes 80 km/h. The true value is 80.47, so the trick reads slightly low and never tells you to go faster than the sign.

The table on the page starts with the usual speed limits, 30, 50, 80, 100, 120 and 130 km/h.

## Wind and boats: knots

A knot is one nautical mile per hour, which is 1.852 km/h or 1.15 mph. Forecasters, pilots and sailors use it because a nautical mile is one minute of latitude on a chart, or very nearly.

On the Beaufort scale used by the US National Weather Service, a gale begins at 34 knots, a storm at 48 and hurricane force at 64. In road terms those are 39, 55 and 74 mph.

## Physics problems

Formulas want meters per second. Divide km/h by 3.6: 50 km/h is 13.89 m/s, so a car at that speed covers nearly 14 meters in the second it takes to react. Multiply by 3.6 to go back. A sprinter who runs 100 m in 10 seconds averages 10 m/s, or 36 km/h.

## Air in ducts

Ventilation work in the United States measures air speed in feet per minute, often written fpm. 500 ft/min is 2.54 m/s. That is how fast the air moves, not how much of it. The amount, in CFM, is the speed times the duct area in square feet.

## What is left out

The page changes the unit of one speed. It does not work out a speed from distance and time, and it leaves out Mach numbers, because the speed of sound changes with air temperature.`,
	features: [
		"km/h, mph, m/s, knots, ft/s and ft/min from one entry",
		"Common values table built around speed limits, wind warnings and lab figures",
		"Mile and nautical mile kept apart, so mph and knots never mix",
		"Exact results are shown in full: 60 mph = 96.56064 km/h",
		"One button turns km/h to mph into mph to km/h",
	],
	howToUse: {
		name: "How to convert km/h to mph",
		steps: [
			{ name: "Type the speed", text: "Enter the figure from the sign, forecast or problem in Value." },
			{ name: "Check From and To", text: "They start on Kilometer per hour and Mile per hour. Use the swap button for an American or British speed." },
			{ name: "Look down the list", text: "In every unit gives knots and m/s for the same speed." },
		],
	},
	faqs: [
		{ question: "What is 100 km/h in mph?", answer: "62.14 mph." },
		{ question: "How fast is a knot?", answer: "1.852 km/h, or about 1.151 mph. A 20 knot wind is 37 km/h." },
		{ question: "How do I change m/s to km/h?", answer: "Multiply by 3.6, because an hour has 3,600 seconds and a kilometer has 1,000 meters." },
		{ question: "Is 60 mph the same as 100 km/h?", answer: "Not quite. 60 mph is 96.6 km/h. 100 km/h is just over 62 mph." },
		{ question: "Can I convert running pace here?", answer: "Pace is time per distance, so it runs the other way round. 12 km/h is 5:00 per kilometer. The pace converter on this site reads and writes minutes and seconds." },
	],
	seoDescription: "Convert km/h to mph, knots, m/s, ft/s and ft/min together. 100 km/h is 62.1 mph. Includes a table of speed limits and wind speeds. No Mach numbers.",
};
