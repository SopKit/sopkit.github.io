import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `TDEE, total daily energy expenditure, is roughly the number of calories that keeps your weight where it is. This calculator estimates your resting burn with the Mifflin-St Jeor equation and multiplies it by an activity factor from 1.2 to 1.9. For a man of 25, 70 kg and 175 cm who exercises three to five days a week, that is 1,674 × 1.55 = 2,594 kcal.

## The activity factor decides the answer

Your measurements are easy to enter correctly. The activity level is a judgement, and it matters more: the same man gets 2,009 kcal as sedentary and 3,180 as extra active. One step on the list changes the result by about 290 kcal, which is a meal.

The five factors are a convention, not something measured on you. The joint FAO, WHO and UNU report on energy needs describes sedentary or lightly active living as 1.40 to 1.69 times resting burn, active living as 1.70 to 1.99 and vigorous as 2.00 to 2.39. By that yardstick 1.2 suits someone who barely leaves a chair. If you work at a desk but walk and do housework, Lightly active is often the better guess.

Count the whole week, not your best one. Three gym hours in a week of 112 waking hours move the average less than people expect, while a job on your feet moves it a lot.

## Targets under the main figure

The table takes 250 or 500 kcal off for losing weight and adds the same amounts for gaining. In the example that gives 2,344 and 2,094 for losing, and 2,844 and 3,094 for gaining. A target under 1,200 kcal for women or 1,500 for men is shown as "too low" instead of as a number, because intakes that small are advised only with medical supervision.

## Turning an estimate into your real number

- Eat close to the maintenance figure for two to three weeks and weigh yourself several mornings a week.
- Compare weekly averages, not single days. Water and salt alone can move the scale by a kilogram or more overnight.
- If the average stays level, you have found your TDEE. If it drifts, change the daily total by 100 to 200 kcal and watch for another two weeks.
- Work it out again after you lose or gain about 5 kg, since a lighter body burns less.

## Exercise calories

Your workouts are already inside the factor. If a watch tells you that a run burned 400 kcal and you eat that on top of a figure based on "Very active", you count the run twice. Choose Sedentary if you prefer to add exercise separately.`,
	features: [
		"Uses Mifflin-St Jeor for resting burn and shows that figure next to the total",
		"Offers five activity levels with the multiplier written beside each one",
		"Gives two targets for losing and two for gaining weight",
		"Replaces targets under 1,200 or 1,500 kcal with a warning",
		"Works in metric or US units and keeps your entries when you switch",
	],
	howToUse: {
		name: "How to calculate TDEE",
		steps: [
			{ name: "Enter your measurements", text: "Choose the units, then fill in Sex, Age, Weight and Height." },
			{ name: "Pick your activity", text: "Set Activity in a normal week by the description. Between two levels, start with the lower one." },
			{ name: "Read Maintenance calories", text: "This is the estimate that keeps your weight steady, with the sum written under it." },
			{ name: "Choose a direction", text: "Use the rows below for slower or faster loss or gain." },
		],
	},
	faqs: [
		{ question: "Is TDEE the same as maintenance calories?", answer: "Yes. If you eat what you burn, weight stays level apart from day-to-day water changes." },
		{ question: "Which activity level should I choose with a desk job and gym three times a week?", answer: "Start with Lightly active. Move to Moderately active if you also walk a lot or your sessions are long, then check it against the scale after two or three weeks." },
		{ question: "Should I eat my TDEE on rest days too?", answer: "You can. The factor spreads your training over the week, so eating the same amount every day works out the same as eating more on training days and less on others." },
		{ question: "Why does another calculator give a different TDEE?", answer: "It may use another resting equation, such as Harris-Benedict, or other names for the same factors. Differences of 100 to 200 kcal are inside the error of any of them." },
		{ question: "Does TDEE go down when I lose weight?", answer: "Yes. By the formula each kilogram lost takes off 10 kcal times your activity factor, and the body usually saves a little more than that on its own." },
	],
	seoDescription: "Estimate the calories you burn in a day from your size and activity, with targets for losing or gaining. Warns when a target is too low to be safe.",
};
