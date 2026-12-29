import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `To turn degrees into radians, multiply by π and divide by 180. So 90° is π/2, about 1.570796 rad. This converter gives that decimal, the exact multiple of π that a math teacher wants to see, and the same angle in gradians, turns, arcminutes and arcseconds.

## Answers with π in them

The row called Multiple of π radians holds the number in front of π. For 45° it reads 0.25, which means π/4. For 120° it reads 0.6666667, or 2π/3.

It works backward as well. Set From to Multiple of π radians, type 2/3, and the degree row says 120°. The fraction is kept as a fraction, so nothing is lost on the way.

## Degrees, minutes and seconds

Maps and telescopes split a degree into 60 minutes and a minute into 60 seconds. Type 30°15'50" with From on Degree and you get 30.26389°, because 15/60 + 50/3600 = 0.26389. Any decimal angle is written back in that form at the top of the list.

A decimal is not minutes. 30.15° is 30°9', not 30°15'. Mixing up those two is an error of a tenth of a degree, about 11 km on the ground going north or south, so take a second look when you copy coordinates.

## Is your calculator in the right mode?

sin 30 is 0.5 in degrees and about −0.988 in radians. If a trigonometry answer looks absurd, check the mode before you check the algebra. Programming languages and spreadsheets nearly always expect radians: in Excel, SIN(30) returns −0.988 and SIN(RADIANS(30)) returns 0.5.

## Gradians

A right angle is 100 gradians and a full circle is 400. Surveyors in parts of Europe use them because the four directions of a square corner fall on 0, 100, 200 and 300. The unit is also called gon or grad, and it is the GRAD or GRA setting on a pocket calculator. Pressing it by accident gives answers that look almost right, since 1 gon is 0.9°.

## Past a full circle

Angles above 360° and below 0° are converted as they are and not wrapped around the circle: 450° is 1.25 turns. Every radian value carries a ≈, because π has no last digit.`,
	features: [
		"Degrees, radians, multiples of π, gradians, turns, arcminutes and arcseconds",
		"Reads and writes degrees-minutes-seconds such as 30°15'50\"",
		"Takes fractions, so 2/3 of π converts to exactly 120°",
		"Keeps angles above a full turn and negative angles as typed",
		"Up to 15 digits for programming work",
	],
	howToUse: {
		name: "How to convert an angle",
		steps: [
			{ name: "Enter the angle", text: "Use a decimal, a fraction, or degrees, minutes and seconds in the Value box." },
			{ name: "Name its unit", text: "Set From. For an answer such as 3π/4, choose Multiple of π radians and type 3/4." },
			{ name: "Read the row you need", text: "Set To for the large result, or read any unit under In every unit." },
		],
	},
	faqs: [
		{ question: "How many degrees is 1 radian?", answer: "180 divided by π, about 57.29578°, or 57° 17′ 44.81″." },
		{ question: "What is 90 degrees in radians?", answer: "π/2, about 1.570796. The Multiple of π radians row shows it as 0.5." },
		{ question: "How do I write decimal degrees as minutes and seconds?", answer: "Multiply the decimals by 60 for minutes, then multiply what is left over by 60 for seconds. For 30.26389° that is 15 minutes and 50 seconds." },
		{ question: "What is the difference between a gradian and a radian?", answer: "They are unrelated in size. A gradian is 1/400 of a circle, or 0.9°. A radian is the angle whose arc is as long as the radius, about 57.3°." },
		{ question: "How many arcseconds are in a degree?", answer: "3,600: sixty minutes of sixty seconds each." },
		{ question: "Can it convert an angle to a slope in percent?", answer: "No. Slope is the tangent of the angle times 100, so 45° is a 100% slope. That is not a change of unit, and this page does not do it." },
	],
	seoDescription: "Convert degrees to radians as a decimal and as a multiple of π, and read or write 30°15'50\". Gradians, turns, arcminutes and arcseconds included.",
};
