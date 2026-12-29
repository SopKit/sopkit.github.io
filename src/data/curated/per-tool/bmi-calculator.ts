import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Your BMI is your weight in kilograms divided by the square of your height in metres. Type both, in kg and cm or in pounds, feet and inches, and the page shows the number and where it falls on the World Health Organization scale and on the lower scale used in India.

## The two scales

The WHO counts an adult as overweight from a BMI of 25 and as having obesity from 30. Below 18.5 is underweight. These limits are the same for men and women.

People of South Asian origin tend to get diabetes and heart disease at a lower BMI, so Indian health authorities draw the lines earlier. A Government of India fact sheet from March 2025 gives 23.0 to 24.9 as overweight and 25 or more as obese.

## One person, two answers

Take somebody who weighs 70 kg and is 170 cm tall. The sum is 70 ÷ (1.70 × 1.70) = 24.2. By the WHO table that is normal. By the Indian table it is overweight.

For that height the page gives a normal weight of 53.5 to 72.0 kg on the WHO scale and 53.5 to 66.2 kg on the Indian one. The label always follows the number you see: a BMI that rounds to 25.0 is treated as 25.0.

## Who should not use it

- Children and teenagers. From 5 to 19 the WHO compares BMI with a reference for the exact age and sex, so an adult table gives a wrong answer. Ask a paediatrician or a school health worker.
- Anyone who is pregnant. The extra weight belongs there, and your antenatal clinic follows it with its own chart.
- Athletes and people with a lot of muscle. Muscle weighs more than fat, and the formula cannot tell which one it is looking at.

It can miss things the other way round as well. An older person who has lost muscle, or someone who carries most fat around the waist, may have a normal BMI and still be at risk. Waist size, blood pressure and blood sugar tell a doctor more than this number alone.

## Getting the measurements right

Stand barefoot against a wall for your height and weigh yourself in light clothes. Height matters more than people expect because it is squared: enter 168 instead of 170 cm in the example and the result moves from 24.2 to 24.8.`,
	features: [
		"Shows the WHO class and the class by the Indian cut-offs at the same time",
		"Takes kilograms and centimetres, or pounds, feet and inches, and converts when you switch",
		"Gives the normal weight range for your height on both scales",
		"Classifies the rounded number you see, so the label never contradicts it",
		"Asks for a correction when a weight or height cannot be right, instead of printing a class",
	],
	howToUse: {
		name: "How to check your BMI",
		steps: [
			{ name: "Pick the units", text: "Stay on Metric (kg, cm) or switch to US (lb, ft, in)." },
			{ name: "Enter your measurements", text: "Fill in Weight and Height. The result changes as you type." },
			{ name: "Read both tables", text: "Under Where that BMI falls, the row marked (you) is yours, once for the WHO and once for India." },
			{ name: "Look at the weight range", text: "Normal weight for your height shows the range in kg or lb for each scale." },
		],
	},
	faqs: [
		{ question: "What is a normal BMI for adults?", answer: "18.5 to 24.9 on the WHO scale. The cut-offs used in India end the normal range at 22.9." },
		{ question: "Which scale should an Indian adult use?", answer: "Doctors in India generally go by the lower one, where overweight starts at 23. If you live elsewhere, ask which table your clinic uses." },
		{ question: "Is BMI different for men and women?", answer: "The adult limits are the same. Women usually have more body fat than men at the same BMI, which is one reason the number is only a first check." },
		{ question: "Can I use this for my child?", answer: "No. From 5 to 19 years BMI is read against a reference for age and sex, and younger children are assessed by weight for height." },
		{ question: "Does a high BMI mean I am ill?", answer: "No. It means a check-up is worth having. Only an examination can say whether your weight affects your health." },
	],
	seoDescription: "Find your adult BMI in kg and cm or in pounds and feet. See the WHO class, the lower cut-offs used in India, and the normal weight for your height.",
};
