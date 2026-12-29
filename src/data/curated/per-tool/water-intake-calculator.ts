import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Healthy adults need roughly 2 to 3.7 litres of water a day in total, and about four fifths of it comes from drinks. Choose your sex and a guideline here to see the amount to drink, in litres or fluid ounces and in glasses of 250 ml.

## What the official figures say

- The US National Academies call 3.7 litres a day adequate for men and 2.7 litres for women, from food and drink together. With about 80% coming from drinks, that leaves close to 3.0 and 2.2 litres to drink.
- The European Food Safety Authority sets 2.5 litres for men and 2.0 for women, again with food included. Drinks alone come to 2.0 and 1.6 litres.
- The dietary guidelines of India's National Institute of Nutrition speak of about 8 glasses, or 2 litres, of water a day, and more in hot weather or with hard physical work.

They differ because they were set in different ways. The American and European values lean on what healthy people in surveys actually took in. None of them is a minimum you fail by drinking less on a cool day.

## Why there is no exact amount for your weight

Many websites multiply your weight by 30 to 40 ml and present the answer as your personal target. The nearest thing in a medical guideline is 25 to 30 ml per kg, from NICE in England, and it was written for hospital patients who get all their fluid through a drip. For 70 kg that is 1.8 to 2.1 litres. The page shows it for comparison and does not base the result on it.

Thirst does most of the work in healthy adults. Older people feel it less, and heat, fever, vomiting or diarrhoea raise the need quickly.

## After sport, use the scales

Sweat differs so much from person to person that a rule per half hour is a guess. Weigh yourself before and after in dry clothes instead. A runner who goes from 70 to 69.2 kg and drank 500 ml on the way lost about 1.3 litres.

Sports medicine advice is to avoid losing more than about 2% of body weight, and equally not to drink more than you sweat out. Too much plain water during hours of exercise can lower the salt in your blood to a dangerous level.

## Who needs different advice

These numbers do not apply to children, or to anyone whose doctor has limited or raised their fluids, as is common in kidney, heart and liver disease. The guidelines have separate, higher values for pregnancy and breastfeeding. This page is general information and cannot replace that advice.`,
	features: [
		"Three published guidelines side by side, with the source named",
		"Separates water from food and drink together from what is left to drink",
		"Litres or US fluid ounces, plus a count of 250 ml glasses",
		"Optional check of the sweat lost in one training session",
		"Shows the hospital rule per kilogram for comparison and says what it was made for",
	],
	howToUse: {
		name: "How to find a daily amount",
		steps: [
			{ name: "Choose units and sex", text: "Pick Metric (kg, cm) or US (lb, ft, in), then set Sex." },
			{ name: "Pick a Guideline", text: "Take the one for your region, or compare all three in the table." },
			{ name: "Read To drink a day", text: "The large number leaves out the water in your food." },
			{ name: "Check a workout", text: "Under After exercise, enter Before, After and what you drank." },
		],
	},
	faqs: [
		{ question: "Do tea and coffee count?", answer: "Yes. The guidelines count all drinks, and milk, juice and soup as well. Plain water has the advantage of no sugar." },
		{ question: "Is eight glasses a day a rule?", answer: "It is a handy round figure that India's nutrition institute also uses. It is not a limit you have to reach on every day." },
		{ question: "Can I drink too much?", answer: "Yes, mainly by drinking large amounts in a short time or during very long exercise. Spread it over the day." },
		{ question: "How do I know I drink enough?", answer: "Pale yellow urine and no lasting thirst are the usual signs in healthy adults. Some vitamins and medicines change the colour." },
		{ question: "Why does my weight hardly matter here?", answer: "The guidelines give one value for all healthy men and one for all healthy women. Weight is used only for the hospital comparison." },
	],
	seoDescription: "How much water to drink a day by US, EU and Indian guidelines, in litres, ounces and glasses. Includes a sweat check for exercise and what the rules mean.",
};
