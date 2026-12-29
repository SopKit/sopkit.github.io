import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Get a list of invented names from eleven regions, for a story, a test account or a game character. First and last name always come from the same region, so you get Harsh Thakur or Oskar Bauer and not a mix of both.

## What you can set

Names from picks a region or all of them. Gender, Show and Begins with narrow the list, for example to female first names with M. How many goes up to 1,000. For Chinese and Korean names, a switch puts the family name first, as it is written there: Wang Wei and not Wei Wang.

Each name has its own copy button. The whole list can be copied, or saved as a CSV file with first and last name in two columns.

## Names for characters

A name tells a reader where and when somebody was born. Before you decide, look at the year. A grandmother born in 1945 rarely has a name that became popular in 1995. Say the full name aloud too. Two names in one story should not begin with the same letter, or readers will mix them up.

## Names for tests

Real names are messier than most forms expect. Someone in south India may use only one name with an initial, and many people in Spain have two family names. The lists here hold common names from each region and do not cover all of that. For a form, add a one-word name, a name with an apostrophe and one with 60 letters yourself.

## Where chance ends

The first and the last names are real and common, and the pair is picked at random. So a person with that name probably exists. Do not use a generated name to pretend to be somebody, and choose another if it turns out to be a known person.`,
	features: [
		"Eleven regions, or a mix of all",
		"Female, male or any, and a first letter if you want",
		"Full names, first names or last names only",
		"Family name first for Chinese and Korean names",
		"Up to 1,000 names, as a list or as CSV",
	],
	howToUse: {
		name: "How to generate names",
		steps: [
			{ name: "Choose the region", text: "Set Names from." },
			{ name: "Narrow it down", text: "Choose Gender, Show and Begins with." },
			{ name: "Set the amount", text: "Enter How many and press New names." },
			{ name: "Take the names", text: "Copy one, press Copy list, or download the CSV file." },
		],
	},
	faqs: [
		{ question: "Can the same name come twice?", answer: "In a long list yes, because the number of common names is limited." },
		{ question: "Can I use the names in a book?", answer: "Yes. A name alone is not protected by copyright." },
		{ question: "Is the choice really random?", answer: "Yes. It uses the random numbers of the browser's security functions, and no name is preferred." },
		{ question: "Are there fantasy names?", answer: "No. All of them are names people have." },
	],
	seoDescription: "Generate random names from eleven regions with matching first and last names. Filter by gender and first letter, up to 1,000 names, copy or CSV.",
};
