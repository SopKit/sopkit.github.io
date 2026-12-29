import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Multiply Celsius by 1.8 and add 32 to get Fahrenheit. Subtract 32 from Fahrenheit and divide by 1.8 to get Celsius. So 37 °C is 98.6 °F, and 100 °F is 37.8 °C. The page works both ways and adds Kelvin and Rankine.

## Doing it in your head

Double the Celsius figure, take off a tenth of that, then add 32. For 25 °C: 50, minus 5, plus 32, gives 77 °F. This is not an estimate. Doubling and dropping a tenth is the same as multiplying by 1.8.

Rougher but faster is to double and add 30. It gives 80 for 25 °C, three degrees too high, and it drifts further off as the weather gets hotter.

## Oven settings

- 180 °C is 356 °F, and recipes round it to 350 °F.
- 200 °C is 392 °F, usually written as 400 °F.
- 220 °C is 428 °F, usually written as 425 °F.

Going back, 350 °F is 176.7 °C. The rounded pairs differ by up to 8 °F, about 4 °C, so a cookbook converted from one country to the other is never exact.

## Fever, freezing and the point where both scales agree

38 °C, a common line for a fever, is 100.4 °F. Water freezes at 0 °C and 32 °F, and boils at 100 °C and 212 °F at normal sea-level pressure. A home freezer at −18 °C is at −0.4 °F, close to zero on an American dial.

At −40 the two scales read the same. Below that, the Fahrenheit number is the lower one.

## A change of 10 degrees is a different question

The 32 belongs to readings, not to differences. If a room warms by 10 °C, it warms by 18 °F, not by 50. Multiply a difference by 1.8 and leave out the 32. This page converts readings only, so typing 10 gives 50 °F.

## Kelvin and Rankine

Both start at absolute zero. Kelvin uses steps the size of a Celsius degree: K = °C + 273.15, with no degree sign. Rankine uses Fahrenheit steps and appears in American engineering texts: °R = °F + 459.67. Nothing can be colder than −273.15 °C, so an entry below that gets an error, not a number.`,
	features: [
		"Celsius, Fahrenheit, Kelvin and Rankine shown together",
		"Prints the formula for the two scales you picked",
		"Refuses temperatures below absolute zero",
		"Table of everyday readings, from a freezer to a hot oven",
		"Accepts minus signs pasted from web pages and recipes",
	],
	howToUse: {
		name: "How to convert Celsius to Fahrenheit",
		steps: [
			{ name: "Type the reading", text: "Put it in Value, with a minus sign if it is below zero." },
			{ name: "Pick the scale it is in", text: "From starts on Celsius. For an American recipe or forecast, press the swap button." },
			{ name: "Read the answer", text: "The large figure is the To scale. The other two scales are in the list beside it." },
		],
	},
	faqs: [
		{ question: "What is 180 °C in Fahrenheit?", answer: "356 °F. American recipes use 350 °F for the same oven setting." },
		{ question: "Is 38 °C a fever?", answer: "38 °C is 100.4 °F, a threshold many health services use for adults. A thermometer reading is not a diagnosis, so follow the advice of your own health service." },
		{ question: "Why add 32?", answer: "The two scales put zero in different places. Water freezes at 0 on the Celsius scale and at 32 on the Fahrenheit scale." },
		{ question: "What is room temperature in Kelvin?", answer: "20 °C is 293.15 K, and 25 °C is 298.15 K. Laboratories use both, so check which one your data table means." },
		{ question: "At what temperature are Celsius and Fahrenheit equal?", answer: "At −40. It is the only reading where the two numbers match." },
	],
	seoDescription: "Convert °C to °F and back, plus Kelvin and Rankine. Shows the formula, a table of oven and body temperatures, and refuses anything below absolute zero.",
};
