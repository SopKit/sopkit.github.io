import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `You can estimate body fat with a tape measure. Men need height, neck and waist; women also need hips. This calculator uses the US Navy circumference method and returns a percentage, the matching fat and lean weight, and where the result sits on the American Council on Exercise (ACE) chart. A man 175 cm tall with a 38 cm neck and an 80 cm waist comes out at 12.8%.

## Where to put the tape

- Neck: just below the voice box, with the tape sloping slightly down towards the front.
- Waist for men: level with the navel. For women: at the narrowest point, usually above the navel.
- Hips, women only: around the widest part of the buttocks.

Stand relaxed, breathe out, and do not pull your stomach in. The tape should touch the skin without denting it.

Small slips matter. In the example, one extra centimetre at the waist raises the result from 12.8% to 13.7%, and one extra centimetre at the neck lowers it to 11.9%. Take each measurement twice and use the average.

## The equations

With all lengths in inches, as printed in the US Defense Department's 2002 instruction:

- Men: 86.010 × log10(waist − neck) − 70.041 × log10(height) + 36.76
- Women: 163.205 × log10(waist + hips − neck) − 97.684 × log10(height) − 78.387

Hodgdon and Beckett developed the method at the Naval Health Research Center in 1984. They reported a standard error of about 3.5 percentage points for men and 3.7 for women. So 13% really means somewhere between 9 and 17 for most men. It is much better at showing change: use the same tape, at the same time of day, every few weeks.

## Reading the ACE bands

ACE puts 14 to 17% for men and 21 to 24% for women in its Fitness band, and 18 to 24% and 25 to 31% in Average. The bands describe groups of people. They are not health limits, and they make no allowance for age.

The page also prints your waist-to-height ratio. NICE, the body that writes UK health guidelines, advises keeping the waist under half your height, and that single number needs no formula at all.

## When not to rely on it

- Very lean, very heavy or very muscular bodies fall outside the people the equations fit well.
- Pregnancy makes the result meaningless.
- Do not use it to predict a US military assessment. The services now screen with waist-to-height ratio, and the Army dropped its tape test altogether in July 2026.`,
	features: [
		"Uses the US Navy equations for men and women",
		"Says exactly where each measurement is taken, by sex",
		"Splits your weight into fat mass and lean mass",
		"Marks your band on the ACE chart",
		"Shows the waist-to-height ratio from the same measurements",
		"Asks you to measure again when the numbers cannot belong to a person",
	],
	howToUse: {
		name: "How to measure your body fat with a tape",
		steps: [
			{ name: "Pick units and sex", text: "Choose centimetres or inches at the top, then set Sex. Women get a Hips field." },
			{ name: "Measure", text: "Follow the hint under Neck, Waist and Hips, and enter the average of two readings." },
			{ name: "Add your weight", text: "Weight does not change the percentage. It is used for fat mass and lean mass." },
			{ name: "Compare over time", text: "Copy the result, repeat the measurement in a few weeks and look at the change." },
		],
	},
	faqs: [
		{ question: "How accurate is the Navy body fat method?", answer: "About two people in three get a result within 3 to 4 percentage points of a laboratory measurement. Loose or slanted tape adds to that." },
		{ question: "Why are hips measured only for women?", answer: "Women store more fat around the hips, and adding that measurement improved the equation for them. For men, waist, neck and height were enough." },
		{ question: "Do I measure at the navel or the narrowest point?", answer: "Men measure at the navel. Women measure at the narrowest part of the waist. Mixing them up can change the result by several points." },
		{ question: "Can I use it without knowing my weight?", answer: "Yes. The percentage appears without it, and only the fat and lean mass lines are left out." },
		{ question: "What is a healthy body fat percentage?", answer: "There is no agreed medical cutoff. ACE counts 25% and over for men and 32% and over for women as obese, and lists 2 to 5% for men and 10 to 13% for women as essential fat, the part the body cannot do without." },
	],
	seoDescription: "Estimate body fat from neck, waist and height, plus hips for women, with the US Navy tape method. Shows fat and lean mass; expect 3 to 4 points of error.",
};
