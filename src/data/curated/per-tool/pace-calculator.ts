import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Running pace is time divided by distance: 10 km in 52 minutes is 5:12 per kilometre, or 8:22 per mile. This calculator finds any one of the three, pace, finish time or distance, from the other two, and lists what the same pace gives for 5K, 10K, a half marathon and a marathon.

## The three directions

- Pace: you ran a known distance and have the time. This is the setting when the page opens.
- Finish time: you know the pace you want to hold. At 9:00 per mile, 26.2 miles take 3:55:48.
- Distance: you have half an hour and an easy pace. At 6:00 per km, 30 minutes cover 5 km.

The unit you choose applies to the distance and to the pace you type. Results always come in both kilometres and miles, with speed in km/h and mph for setting a treadmill.

## Writing the time

Two parts are read as minutes and seconds, three as hours, minutes and seconds. So 52:00 is fifty-two minutes and 1:45:00 is an hour and three quarters. You can also write 1h 45m.

The classic slip is 1:45 for a half marathon. That is read as one minute and 45 seconds. The calculator refuses it, because no person has run that fast, and reminds you to add the hours.

## Same pace is not a race prediction

The lines for other distances assume that you hold the pace all the way. Hardly anyone can take a 5K pace to the marathon. If 10 km takes you 52 minutes, the marathon line says 3:39:25, and your real marathon will be slower. Use those lines to see what a target demands, then plan from a recent race close to that length.

## Handy reference points

- 5:00 per km is 12 km/h, 8:03 per mile, and a 50-minute 10K.
- 6:00 per km is 10 km/h, 9:39 per mile, and a 1:00:00 10K.
- A two-hour half marathon needs about 5:41 per km.

Course distance matters as well. Weaving through a crowd or running wide on corners adds a few hundred metres to a marathon, so aim a few seconds per kilometre faster than the exact figure if a round number is your goal.`,
	features: [
		"Finds pace, finish time or distance from the other two values",
		"Accepts kilometres or miles and answers in both",
		"Adds speed in km/h and mph for treadmills",
		"Lists 5K, 10K, half marathon and marathon times at the same pace",
		"Catches times written without the hours",
	],
	howToUse: {
		name: "How to calculate running pace",
		steps: [
			{ name: "Choose what to find", text: "Set Find to Pace, Finish time or Distance." },
			{ name: "Set the unit", text: "Distance unit applies to both the distance and the pace you enter." },
			{ name: "Fill in two values", text: "Type distance and time for a pace, or use the pace box for the other two. The unused box is ignored." },
			{ name: "Run it", text: "Press Run Running Pace Calculator and copy the result if you want to keep it." },
		],
	},
	faqs: [
		{ question: "How do I convert pace per km to pace per mile?", answer: "Multiply the seconds per kilometre by 1.609344. A pace of 5:00 per km is 300 seconds, which becomes 483 seconds or 8:03 per mile." },
		{ question: "What pace do I need for a sub-4-hour marathon?", answer: "Just under 5:41 per km or 9:09 per mile. Plan for a few seconds faster, because most runners cover slightly more than 42.195 km." },
		{ question: "How do I turn pace into treadmill speed?", answer: "Divide 60 by the pace in minutes. A pace of 6:00 per km is 10 km/h, and 10:00 per mile is 6 mph." },
		{ question: "Does it work for walking and cycling?", answer: "Walking, yes. For cycling the speed line is the useful one, but a pace faster than 1:20 per km is rejected as too fast for a runner." },
		{ question: "Is 6 minutes per km a good pace?", answer: "It is a comfortable steady pace for many recreational runners and gives a one-hour 10K. What counts as good depends on your age, training and distance." },
	],
	seoDescription: "Work out running pace, finish time or distance in km and miles, with speed for the treadmill and 5K to marathon times at the same pace.",
};
