import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A calorie deficit means eating less than you burn. This page works out what you burn in a day, takes off the deficit you choose, and stops at 1,500 kcal for men and 1,200 for women, because lower intakes are advised only under medical supervision. A 28-year-old man of 75 kg and 178 cm with light exercise burns about 2,375 kcal, so a 500 kcal deficit leaves 1,875 a day.

## What happens at the minimum

Smaller and less active people often have no room for a 500 kcal cut. Take a woman of 35 who weighs 55 kg, is 158 cm tall and sits most of the day. She burns about 1,442 kcal. Taking off 500 would leave 942, so the calculator shows 1,200 and says that the real deficit is 242.

Two cases get no target at all. If your BMI is under 18.5 the page says so and suggests seeing a doctor. If you already burn no more than the minimum, it tells you that no deficit fits and that more activity is the way to create one.

## Choosing the size of the deficit

- 250 kcal is about a small snack less each day. It is slow, but easier to keep up.
- 500 kcal is the common starting point. US obesity guidelines from 2013 list a 500 or 750 kcal deficit among the options for adults who need to lose weight.
- 750 kcal makes sense only if you burn a lot. For many people it runs into the minimum.

## Why the scale slows down

The old rule that 3,500 kcal equals a pound of fat works for the first weeks and then promises too much. A smaller body burns less, and people move less when they eat less. In one published analysis of weight loss trials the volunteers lost about 20 lb where the rule predicted nearly 28.

That is why this page gives a daily target and no finishing date. The Body Weight Planner from the US National Institutes of Health models the slowdown if you want a timeline. Come back and enter your new weight after every 4 or 5 kg.

## Where the numbers come from

Resting burn uses the Mifflin-St Jeor equation. It is then multiplied by an activity factor between 1.2 and 1.9. If you choose a level that is one step too high, the result can swallow more than half of a 500 kcal deficit, so be modest there and let two or three weeks of weighing correct it.

Part of any loss is muscle. Eating enough protein and doing some strength training keeps that part smaller.`,
	features: [
		"Works for women and men, with the minimum intake that applies to each",
		"Offers deficits of 250, 500 and 750 kcal a day",
		"Shows the deficit you really get when the target is held at the minimum",
		"Gives no weight loss target for a BMI under 18.5",
		"Shows resting burn and total burn beside the target",
	],
	howToUse: {
		name: "How to set a calorie deficit",
		steps: [
			{ name: "Enter your details", text: "Choose the units and fill in Sex, Age, Weight and Height." },
			{ name: "Describe your week", text: "Pick the closest line under Activity in a normal week." },
			{ name: "Choose Daily deficit", text: "Start with 500 kcal, or 250 if you are close to your goal." },
			{ name: "Read any note under the target", text: "It says when the target was held at the minimum or why none is shown." },
		],
	},
	faqs: [
		{ question: "How big should my calorie deficit be?", answer: "For most adults with weight to lose, 250 to 500 kcal a day is manageable. Larger cuts are harder to keep and cost more muscle." },
		{ question: "How much will I lose with a 500 calorie deficit?", answer: "Close to 0.45 kg (1 lb) a week at first, on paper. Early losses include water, and the pace slows as you get lighter." },
		{ question: "Is 1,200 calories a day safe?", answer: "It is the lower limit usually given for women without supervision, not a goal. Men should not go under about 1,500. Anyone with a medical condition should ask a doctor first." },
		{ question: "Why am I not losing weight in a deficit?", answer: "Usually the deficit is smaller than planned: oil, drinks and snacks go uncounted, or the activity level was set too high. Water can also hide fat loss for a couple of weeks." },
		{ question: "Should I eat back exercise calories?", answer: "Not if you picked an activity level that includes your training. If you chose Sedentary, you can eat back part of what a workout burned." },
	],
	seoDescription: "Set a daily calorie target from your size, activity and a 250, 500 or 750 kcal deficit. Never goes under 1,200 kcal for women or 1,500 for men.",
};
