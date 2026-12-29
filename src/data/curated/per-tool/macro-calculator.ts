import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Macros are protein, carbohydrate and fat counted in grams. To turn calories into macros, give each one a share of the total, then divide by 4 kcal per gram for protein and carbohydrate and by 9 for fat. At 2,000 kcal with a 40/30/30 split that is 200 g of carbohydrate, 150 g of protein and 67 g of fat. This page does the sum for five ready-made splits or for percentages you set yourself.

You need a calorie number to begin with. If you do not have one, the TDEE Calculator estimates what you burn, and the Calorie Deficit Calculator turns that into a target for losing weight.

## The splits, in the order carbohydrate / protein / fat

- Balanced, 40/30/30: common in fitness plans, with more protein than most people eat.
- Within US guideline ranges, 50/20/30: fits the ranges the National Academies set for adults, 45 to 65% carbohydrate, 10 to 35% protein and 20 to 35% fat.
- High protein, 30/40/30, and Low carb, 25/40/35: both put protein at 40%, above that range.
- Keto, 5/25/70: at 2,000 kcal it allows only 25 g of carbohydrate a day, next to 156 g of fat.

A note under the result says when a split falls outside those ranges. That is information, not a verdict: they were set for the general population, not for athletes or for medical diets.

## Percentages can mislead, so check the grams

The same 30% of protein means 150 g on 2,000 kcal but only 98 g on 1,300 kcal. Your body needs grams according to its size, not a share of the menu. Enter your weight and the page shows protein per kilogram. It tells you if you fall below 0.8 g, the adult minimum, or go above 2.2 g, beyond what is usually advised for building muscle.

A practical order is to fix protein first, keep fat at 20% or more, and let carbohydrate fill what is left. Choose "Set my own percentages" for that. The three numbers must make 100.

## What the figures leave out

- Food labels round, and fibre and sugar alcohols give less than 4 kcal per gram. Your logged total will rarely match to the calorie, and being within 5 to 10 g is close enough.
- Alcohol has 7 kcal per gram and belongs to none of the three.
- For weight change, total calories matter more than the split. The split affects hunger, training and how much muscle you keep.`,
	features: [
		"Converts daily calories to grams of protein, carbohydrate and fat",
		"Includes five splits plus one you set yourself",
		"Shows protein per kilogram of body weight if you enter a weight",
		"Compares the split with the National Academies ranges for adults",
		"Warns when the calorie target is under the usual minimum for women or men",
	],
	howToUse: {
		name: "How to calculate your macros",
		steps: [
			{ name: "Enter Calories a day", text: "Use your own target, from 800 to 10,000 kcal." },
			{ name: "Choose a Macro split", text: "Pick one from the list, or Set my own percentages and fill in Carbs, Protein and Fat." },
			{ name: "Add your weight", text: "Body weight in kg is optional and adds the protein per kilogram check." },
			{ name: "Use the grams", text: "Enter the figures from Grams a day into your food diary app or meal plan." },
		],
	},
	faqs: [
		{ question: "What is the best macro split for weight loss?", answer: "There is no single best one. Keep a calorie deficit and enough protein, and choose the balance of fat and carbohydrate you can stick to." },
		{ question: "How many grams of protein is 30% of 2,000 calories?", answer: "150 g. Thirty percent is 600 kcal, and protein has 4 kcal per gram." },
		{ question: "How many carbs are in a keto diet?", answer: "At the 5% used here, 25 g a day on 2,000 kcal and about 19 g on 1,500. People with diabetes should not start keto without their doctor, because medicine doses may need to change." },
		{ question: "Do I need to hit every macro exactly?", answer: "No. Protein and total calories are worth aiming at. Fat and carbohydrate can trade places from day to day." },
		{ question: "Should I count net carbs or total carbs?", answer: "This page works with calories, so it means total carbohydrate. If your plan counts net carbs, take fibre off on the food side." },
	],
	seoDescription: "Turn a calorie target into grams of protein, carbs and fat with preset or custom splits, and check protein per kg of body weight. 4-4-9 method.",
};
