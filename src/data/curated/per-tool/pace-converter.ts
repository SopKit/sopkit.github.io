import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Multiply your time per kilometer by 1.609344 to get your time per mile. A pace of 5:30 per km is 8:51 per mile. Type the pace the way your watch shows it, with a colon, and the page also gives km/h, mph and the time for one 400 m lap.

## The sum, written out

Pace is a time, so it has to become seconds first.

- 5:30 is 5 × 60 + 30 = 330 seconds.
- 330 × 1.609344 = 531.08 seconds.
- 531.08 seconds is 8 minutes and 51.1 seconds.

To go from miles to kilometers, divide instead. 8:00 per mile is 480 ÷ 1.609344 = 298.3 seconds, or 4:58.3 per km.

## 5:30 is not 5.30

A pace has 60 seconds in a minute, so decimals mislead. 5.5 minutes is 5:30, and 5.30 minutes is 5:18. When you type a decimal the page treats it as minutes and tells you how it read it, so you can see at once if you meant a colon.

## Setting a treadmill

A treadmill wants a speed. Divide 60 by the minutes per kilometer for km/h: 5:00 per km is 12 km/h. Divide 60 by the minutes per mile for mph: 8:00 per mile is 7.5 mph. You can start from the treadmill too. Set From to Kilometers per hour, enter 10, and the pace is 6:00 per km.

## On the track

The lap row is the pace multiplied by 0.4. At 5:30 per km a lap takes 2:12, and at 4:10 it takes 1:40. That holds for lane 1, where a lap is 400 m. The outer lanes are longer.

## How much rounding costs

Results keep tenths of a second. Dropping them is fine for a training run. Over the 26.2 miles of a marathon, half a second per mile adds up to 13 seconds.

This page changes units and nothing else. For a finish time over 5 km, 10 km or a marathon, use a running pace calculator, which needs a distance and a time.`,
	features: [
		"Minutes per km, minutes per mile, lap time, km/h, mph and seconds per meter",
		"Reads 5:30 with a colon, and explains how it read a decimal such as 5.5",
		"Works from speed to pace as well, for treadmill settings",
		"Keeps tenths of a second instead of rounding to the nearest second",
		"Refuses 5:75 or 5:3 and says how to type the time",
	],
	howToUse: {
		name: "How to convert a running pace",
		steps: [
			{ name: "Type the pace", text: "Enter minutes and seconds with a colon in Value, such as 5:30." },
			{ name: "Set what it is per", text: "From starts on Minutes per kilometer. Choose Minutes per mile, or km/h or mph if you have a speed." },
			{ name: "Read the other units", text: "The large result follows To, and the list shows the lap time and both speeds." },
		],
	},
	faqs: [
		{ question: "What is a 5:00 per km pace per mile?", answer: "8:02.8 per mile, or 12 km/h." },
		{ question: "How do I convert min/mile to min/km?", answer: "Turn the time into seconds, divide by 1.609344 and turn it back into minutes and seconds. 8:00 per mile becomes 4:58.3 per km." },
		{ question: "What pace is 10 km/h?", answer: "6:00 per km, which is 9:39.4 per mile." },
		{ question: "Why did 5.30 give me 5:18?", answer: "Because 5.30 is a decimal: five minutes and 30 hundredths of a minute, and 0.30 × 60 is 18 seconds. Use a colon for minutes and seconds." },
		{ question: "Can I enter a pace slower than an hour per mile?", answer: "Yes. Type hours, minutes and seconds, such as 1:05:00, for a steep hike." },
	],
	seoDescription: "Convert running pace from min/km to min/mile, km/h, mph and 400 m laps. Type 5:30 with a colon. 5:30 per km is 8:51 per mile. Works for treadmills.",
};
