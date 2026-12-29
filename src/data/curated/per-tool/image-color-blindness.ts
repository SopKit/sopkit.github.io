import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This simulator recolors a picture the way it looks to people with protanopia, deuteranopia, tritanopia or no color vision. Add a chart, a map or a screenshot, press Simulate, and compare the four versions with the original to see which colors run together.

About 1 in 12 men and 1 in 200 women of Northern European descent have some form of red-green color blindness, so on a public page it is a normal part of the audience.

## A red and a green that become the same

Take a status chart with red #E63946 for failed and green #27AE60 for passed. After the deuteranopia simulation, the red is #988940 and the green is #9F9465. Both are a dull khaki, and only a small difference in brightness is left. A reader with this type of vision cannot sort the bars by color.

Changing the green to a blue would solve it here, because blue and yellow tones stay apart for red-green types. Tritanopia is different: there, blue and green move together. This is why it pays to look at all four versions before you settle on a palette.

## The four types

- Protanopia: the cones for long wavelengths are missing. Reds become dark and brownish.
- Deuteranopia: the cones for medium wavelengths are missing. Greens and reds turn into similar yellows and browns.
- Tritanopia: the cones for short wavelengths are missing. This is rare and affects blue against green and yellow against pink.
- Achromatopsia: no color at all, only light and dark. It is very rare.

Most people who are color blind have a milder form in which one cone type is shifted instead of missing. Lower the Severity to 50% or so to get an idea of that.

## Where the numbers come from

The first three types use the matrices published by Machado, Oliveira and Fernandes in 2009, applied to linear light as the authors intended. Severities between their published steps of 10% are interpolated. For achromatopsia, every pixel gets the grey of its luminance. Neutral greys, black and white are the same in all versions, which you can use as a quick check.

## What the pictures can and cannot tell you

- They are a model of average vision. Two people with the same diagnosis can see the same chart differently.
- Your own screen is part of the result. Night modes and color filters on your device change it, so switch them off.
- A passing look is not a contrast test. Text also needs enough difference in brightness, which a contrast checker measures.
- Color blind people read many colors correctly from experience and context. If two colors are close in the simulation, add labels, patterns or direct text instead of guessing how someone copes.`,
	features: [
		"Protanopia, deuteranopia, tritanopia and achromatopsia side by side in one run",
		"Severity from 10% to 100% for milder color vision deficiencies",
		"Matrices from the 2009 study by Machado, Oliveira and Fernandes, computed in linear light",
		"Original picture shown first for comparison, which you can switch off",
		"Every version as a PNG at the original size, or all of them in one ZIP",
	],
	howToUse: {
		name: "How to check an image for color blind readers",
		steps: [
			{ name: "Add the picture", text: "Drop a screenshot, chart or photo on the Image box, or paste it from the clipboard." },
			{ name: "Choose the type", text: "Leave Color vision on All four types, or pick a single one." },
			{ name: "Set the severity", text: "Keep 100 for a missing cone type. Enter 40 to 60 for a milder form." },
			{ name: "Compare", text: "Press Simulate and look for colors that carried a meaning in the original and now look alike." },
		],
	},
	faqs: [
		{ question: "Which type of color blindness should I test first?", answer: "Deuteranopia, because green-type deficiencies are the most common. If the design works there, check protanopia next, since it also darkens reds." },
		{ question: "Does this tell me whether I am color blind?", answer: "No. It changes pictures for people who want to see the effect. An optometrist can test your color vision." },
		{ question: "What do I do when two colors look the same?", answer: "Make one clearly lighter than the other, or swap a hue so that you pair blue with orange or yellow. Then add a label, icon or pattern so that nothing depends on color alone." },
		{ question: "Why does the red in my picture turn almost black under protanopia?", answer: "Without long-wavelength cones, red light barely registers, so strong reds lose most of their brightness. Red text on black can disappear completely." },
		{ question: "Can I test a video or a live website?", answer: "Take a screenshot and test that. Chrome and Firefox developer tools can also simulate vision types on an open page." },
		{ question: "Are the results saved in another format than PNG?", answer: "No, always PNG, because JPG compression would shift the colors you are trying to judge." },
	],
	seoDescription: "See a chart, map or screenshot as people with protanopia, deuteranopia, tritanopia or no color vision see it, at a severity from 10% to 100%.",
};
