import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Basal metabolic rate is the energy your body uses in a day at complete rest, before any movement or digestion. A 25-year-old man of 70 kg and 175 cm has a BMR of about 1,674 kcal by the Mifflin-St Jeor equation. Enter your own sex, age, weight and height to get that figure, a second one from the revised Harris-Benedict equation, and a table that scales it up to a full day.

## The two equations

Mifflin-St Jeor (1990), in kilograms, centimetres and years:

- Men: 10 × weight + 6.25 × height − 5 × age + 5
- Women: 10 × weight + 6.25 × height − 5 × age − 161

Harris-Benedict in the version Roza and Shizgal published in 1984:

- Men: 88.362 + 13.397 × weight + 4.799 × height − 5.677 × age
- Women: 447.593 + 9.247 × weight + 3.098 × height − 4.330 × age

For a woman aged 30 at 60 kg and 165 cm, the first gives 600 + 1,031.25 − 150 − 161 = 1,320 kcal and the second gives 1,384. A gap of 50 to 100 kcal between them is normal.

## Which one to trust

A 2005 review of the research found that Mifflin-St Jeor landed within 10% of the measured value for more people than the other equations tested, so it is the main result here. It is still a prediction. In a 2003 study that compared both with laboratory measurements, Mifflin missed by more than 10% for 22% of the volunteers and Harris-Benedict for 33%.

Both equations see only total weight. Two people of the same size get the same answer even if one carries far more muscle, so expect the figure to be low for a muscular body and high for one with a lot of fat. The Mifflin sample was 498 adults aged 19 to 78, which is why the page does not accept an age under 18.

## Reading the numbers

Each extra kilogram adds 10 kcal, each centimetre 6.25, and each birthday takes away 5. Crash dieting lowers the real figure by more than the lost weight alone explains, and thyroid disease, fever and pregnancy change it in ways no formula here can follow.

BMR is not a calorie target. It leaves out walking, work, exercise and digesting food. The table below the result multiplies it by the usual activity factors, from 1.2 for a desk day to 1.9 for hard physical work with training. A resting test at a clinic, done with a mask or hood that measures your breath, is the way to replace the estimate with a measurement.`,
	features: [
		"Calculates Mifflin-St Jeor and revised Harris-Benedict from the same entries",
		"Accepts kilograms and centimetres or pounds, feet and inches, and converts when you switch",
		"Lists daily burn at five activity levels",
		"Explains what is wrong when an age, weight or height cannot be right",
		"Copies both results with the name of each equation",
	],
	howToUse: {
		name: "How to find your BMR",
		steps: [
			{ name: "Choose units", text: "Pick Metric (kg, cm) or US (lb, ft, in) at the top." },
			{ name: "Fill in your measurements", text: "Set Sex, Age, Weight and Height. Use your current weight, not a goal weight." },
			{ name: "Read the top figure", text: "Calories at complete rest shows Mifflin-St Jeor first and Harris-Benedict below it." },
			{ name: "Move on to a full day", text: "Find your activity level in the table to see roughly what you burn in 24 hours." },
		],
	},
	faqs: [
		{ question: "What is a normal BMR?", answer: "It depends on size, sex and age, so there is no single normal. The formula puts a 60 kg, 165 cm woman of 30 at about 1,320 kcal and a 70 kg, 175 cm man of 25 at about 1,674." },
		{ question: "What is the difference between BMR and RMR?", answer: "BMR is measured under strict conditions after a night's sleep and a fast. Resting metabolic rate is measured more loosely and comes out slightly higher. Mifflin-St Jeor was built on resting measurements, and most calculators use the two names for the same figure." },
		{ question: "Should I eat fewer calories than my BMR to lose weight?", answer: "Work from total daily burn instead and take a moderate amount off that. Intakes under about 1,200 kcal for women or 1,500 for men are advised only with medical supervision." },
		{ question: "Why do men get a higher result than women?", answer: "At the same weight, height and age the equation adds 166 kcal for men, because men on average carry more lean tissue at the same weight." },
		{ question: "Does muscle raise BMR?", answer: "Yes, muscle uses more energy at rest than fat, but these equations cannot see it. You would need a formula based on lean mass and a good body fat measurement." },
	],
	seoDescription: "Estimate resting calories from sex, age, weight and height with Mifflin-St Jeor and revised Harris-Benedict, in metric or US units. Adults only.",
};
