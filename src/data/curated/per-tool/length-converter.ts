import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `One inch is exactly 2.54 centimeters, so multiply inches by 2.54 to get centimeters and divide centimeters by 2.54 to get inches. This page does that sum for eleven units, from nanometers to nautical miles, and lists the answer in all of them at the same time.

## A person's height, in both directions

Type 180 with From set to Centimeter and the inch result is 70.86614. Nobody gives a height that way, so the list beside it also shows 5 ft 10.87 in.

The other way round, set From to Foot and type 5'11". The answer is 180.34 cm, with every digit shown.

Watch the decimal point here. 5.9 feet is not 5 feet 9 inches. The .9 is nine tenths of a foot, which is 10.8 inches, so 5.9 ft is 5 ft 10.8 in. Five feet nine inches is 5.75 ft.

## Fractions on drill bits, pipes and tape measures

The Value box reads fractions. 5/8 with From set to Inch gives 15.875 mm, and 5 1/2 is taken as five and a half. No need to work out the decimal first.

## Five definitions behind the numbers

- 1 inch = 25.4 mm
- 1 foot = 0.3048 m
- 1 yard = 0.9144 m
- 1 mile = 1,609.344 m
- 1 nautical mile = 1,852 m

These are agreed definitions, not measurements, so going from imperial to metric is exact. Going back usually is not, because dividing by 25.4 gives digits that never stop. The ≈ sign marks those results: 1 cm ≈ 0.3937008 in.

## Old American land surveys

Until the end of 2022 the United States also had a survey foot of 1200/3937 m, about two parts in a million longer than the foot used here. Over 100 miles the gap grows to about one foot. It does not matter for a room or a road trip. It does matter for state plane coordinates in old survey records, and this converter does not handle those.`,
	features: [
		"Eleven units: nm, µm, mm, cm, m, km, inch, foot, yard, mile and nautical mile",
		"Reads heights typed as 5'11\" or 5 ft 11 in when From is set to Foot",
		"Reads fractions and mixed numbers such as 5/8 and 5 1/2",
		"Adds a feet-and-inches line to every result that has both",
		"Marks rounded results with ≈ and leaves exact ones unmarked",
		"Rounding menu from whole numbers to 15 digits",
	],
	howToUse: {
		name: "How to convert a length",
		steps: [
			{ name: "Type the length", text: "Enter a number, a fraction or a height in the Value box." },
			{ name: "Set From", text: "Pick the unit your number is in." },
			{ name: "Set To", text: "Pick the unit you want, or choose its row under In every unit." },
			{ name: "Copy the answer", text: "Copy number puts the plain digits on the clipboard, without commas, ready for a spreadsheet." },
		],
	},
	faqs: [
		{ question: "How many centimeters are in an inch?", answer: "Exactly 2.54. The inch has been defined through the metric system since 1959, so there is no rounding in that number." },
		{ question: "How do I turn centimeters into feet and inches?", answer: "Divide by 2.54 for total inches, take out the 12s for feet, and what is left is inches. For 180 cm that is 70.87 inches, or 5 ft 10.87 in. The page does the split for you." },
		{ question: "What is 5/8 inch in millimeters?", answer: "15.875 mm exactly. Type 5/8 in the Value box with From set to Inch." },
		{ question: "Is a nautical mile the same as a mile?", answer: "No. A nautical mile is 1,852 m and a road mile is 1,609.344 m, so the nautical mile is about 15% longer." },
		{ question: "What is a micron?", answer: "Another name for a micrometer, one thousandth of a millimeter. It is listed here as Micrometer (micron)." },
		{ question: "Why does my result have a ≈ sign?", answer: "Because its decimals go on forever or run past 16 digits, and the page has rounded it. Choose 15 digits in the Rounding menu if you need more of them." },
	],
	seoDescription: "Convert cm to inches, feet to meters and nine more length units at once. Accepts 5'11\" and fractions like 5/8, and marks which results are exact.",
};
