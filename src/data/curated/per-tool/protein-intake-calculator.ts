import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Daily protein depends on your weight and on what you ask of your body. At 70 kg the minimum for a healthy adult is about 56 g, an active person is usually told 84 to 112 g, and someone lifting to build muscle 112 to 154 g. Enter your weight and the page shows your range, the amount per meal, and every guideline side by side with its source.

## Five guidelines, five answers

- Minimum, 0.8 to 0.83 g per kg: the US recommended allowance is 0.8, and India's ICMR-NIN set 0.83 in 2020. It is meant to prevent deficiency in nearly all healthy adults, not to be the best amount for training.
- Healthy and over 65, 1.0 to 1.2: a European expert group (ESPEN) advised at least this much to help older people hold on to muscle.
- Active, 1.2 to 1.6: the goal in the Dietary Guidelines for Americans 2025-2030.
- Training most days, 1.4 to 2.0: the position of the International Society of Sports Nutrition.
- Building muscle, 1.6 to 2.2: a 2018 review of 49 trials saw gains level off at about 1.6. The upper figure is a margin many coaches add, not a proven need.

## Which weight to enter

Use your current weight if it is in or near the healthy range. If your BMI is 30 or more, enter a healthy weight for your height. Body fat needs little protein, and multiplying 130 kg by 1.6 gives a target that is hard to eat and has no clear benefit.

## What the grams look like on a plate

One large egg has about 6 g of protein, 100 g of cooked chicken breast about 31 g, and 100 g of cooked lentils about 9 g. For 28 g at a meal you could eat 90 g of chicken, or two eggs with 180 g of cooked lentils.

India's 0.83 figure assumes good quality protein. For diets built mostly on cereals the same report uses 1 g per kg, because rice and wheat are short of lysine. Eating dal with rice or roti in the same day covers that gap.

## Spreading it out

The result divides the total over two to five meals. Hitting the total matters most. Dividing it is mainly a way to make 100 g or more manageable, and it helps if breakfast is currently the meal without any.

## Who should not use these numbers

Kidney disease often calls for less protein, not more. Children, and women who are pregnant or breastfeeding, have their own recommendations. The calculator covers healthy adults only.`,
	features: [
		"Turns weight in kg or lb into a daily range in grams",
		"Covers five situations, from the basic minimum to building muscle",
		"Names the organisation or study behind every range",
		"Divides the total over two to five meals",
		"Lists all five guidelines at your weight in one table",
	],
	howToUse: {
		name: "How to work out your protein needs",
		steps: [
			{ name: "Enter your weight", text: "Choose Metric or US units and fill in Weight." },
			{ name: "Choose what fits you best", text: "Pick the line that matches your age and training." },
			{ name: "Set Meals with protein", text: "Choose how many meals you want to spread it over." },
			{ name: "Compare", text: "Look at Every guideline at your weight to see how far apart the recommendations are." },
		],
	},
	faqs: [
		{ question: "How much protein do I need to build muscle?", answer: "About 1.6 g per kg a day covers most people who lift, or 112 g at 70 kg. Going up to 2.2 g is common practice but adds little on average." },
		{ question: "Is 100 g of protein a day enough?", answer: "For most adults under about 80 kg, yes, even with regular exercise. It equals 1.4 g per kg at 70 kg and 1.1 at 90 kg." },
		{ question: "Can too much protein damage healthy kidneys?", answer: "Studies in healthy adults have not shown harm at the ranges listed here. If you have kidney disease, or diabetes that has affected your kidneys, follow your doctor's limit instead." },
		{ question: "How do vegetarians reach these amounts?", answer: "With dal, beans, soya, paneer, curd, milk, nuts and eggs if you eat them. Soya chunks are among the most concentrated of these." },
		{ question: "Should I eat protein right after a workout?", answer: "The daily total matters more than the exact hour. A normal meal within a few hours of training is fine." },
	],
	seoDescription: "Find your daily protein in grams from your weight and goal, with ranges from the US, ICMR-NIN, ESPEN and sports nutrition guidelines side by side.",
};
