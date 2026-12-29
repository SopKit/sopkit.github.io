import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `For a man of 175 cm, the four classic ideal weight formulas give 68.7 to 72.0 kg, while the healthy BMI range covers 56.7 to 76.3 kg. This page shows both for your height and sex, so you can see how narrow the "ideal" figures are next to the range that health bodies use.

## Four formulas, one pattern

Each formula starts from a base weight at 5 feet and adds a fixed amount for every inch above that.

- Devine (1974): men 50 kg + 2.3 kg per inch, women 45.5 kg + 2.3 kg
- Robinson (1983): men 52 kg + 1.9 kg, women 49 kg + 1.7 kg
- Miller (1983): men 56.2 kg + 1.41 kg, women 53.1 kg + 1.36 kg
- Hamwi (1964): men 48 kg + 2.7 kg, women 45.5 kg + 2.2 kg

A woman of 165 cm is 4.96 inches over 5 feet. Devine gives her 45.5 + 2.3 × 4.96 = 56.9 kg, Robinson 57.4, Miller 59.8 and Hamwi 56.4. Her healthy BMI range is 50.4 to 67.8 kg.

## They were not written as goals

Devine's equation appeared in a paper on dosing the antibiotic gentamicin, where doctors needed a rough size for a patient. A later history of these equations traced it to an old rule of thumb based on height and weight tables. Robinson and Miller refitted the idea to tables from the Metropolitan Life insurance company. None of the four was written as a personal target.

They are still in use in hospitals for some doses and ventilator settings. For your own body, treat them as a curiosity and the BMI range as the wider, better tested guide.

## The BMI range, and when it shifts

The range shown is the weight at a BMI of 18.5 to 24.9, the band the World Health Organization calls normal for adults. If you enter your weight, the page also tells you your BMI and its category.

People of South Asian, Chinese and some other Asian backgrounds tend to have more body fat at the same BMI. A WHO expert group suggested 23 and 27.5 as extra points for action in Asian populations, so the upper end of the range here may be generous for you. For a height of 175 cm, a BMI of 23 is about 70 kg.

## Limits

- Below 5 feet (152.4 cm) the formulas have no answer, and the page says so instead of guessing.
- Muscle, frame and age are not considered. An athlete can sit above every figure and be in good shape.
- The result is for adults. Children need growth charts for their age.`,
	features: [
		"Compares Devine, Robinson, Miller and Hamwi for your height and sex",
		"Shows the weight range for a healthy BMI at the same height",
		"Prints the base and per-inch value of each formula, so you can redo the sum",
		"Gives your current BMI and category if you enter a weight",
		"Works in kilograms and centimetres or pounds, feet and inches",
	],
	howToUse: {
		name: "How to find your ideal weight range",
		steps: [
			{ name: "Set units and sex", text: "The formulas have separate values for men and women." },
			{ name: "Enter your height", text: "Measure without shoes. Half an inch moves a formula by roughly a kilogram." },
			{ name: "Enter your weight if you like", text: "It is used only for the BMI line." },
			{ name: "Compare the two ranges", text: "Read Healthy BMI range first, then see where the formulas fall inside it." },
		],
	},
	faqs: [
		{ question: "Which ideal weight formula is best?", answer: "None is best for judging health. Devine is the usual choice for medicine doses. For yourself, the healthy BMI range is a better guide." },
		{ question: "What is the ideal weight for 5 feet 6 inches?", answer: "At 5 ft 6 in, Devine gives 63.8 kg (140.7 lb) for a man and 59.3 kg (130.7 lb) for a woman. The healthy BMI range at that height is about 52 to 70 kg." },
		{ question: "Does ideal weight change with age?", answer: "Not in these formulas, which use height and sex only. Doctors often accept a slightly higher BMI in older adults, so ask yours what suits you." },
		{ question: "Why is there no result for my height?", answer: "The formulas begin at 5 feet. If you are shorter, only the BMI range is shown." },
		{ question: "I am muscular and above the range. Is that a problem?", answer: "Not by itself. Weight cannot tell muscle from fat, so check your waist or a body fat estimate before drawing a conclusion." },
	],
	seoDescription: "Compare ideal weight by the Devine, Robinson, Miller and Hamwi formulas with the healthy BMI range for your height, in kg or lb. For adults.",
};
