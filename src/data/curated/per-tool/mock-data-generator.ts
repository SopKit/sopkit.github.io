import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make rows of invented test data as JSON or CSV. You write the columns, for example "name: full name" and "amount: decimal 10 to 500", and get up to 10,000 rows that look real but belong to nobody.

## Columns in one line each

Each line is a name, a colon and a kind. These lines are the start value of the tool:

- id: number
- name: full name
- email: email
- city: city
- joined: date 2024-01-01 to 2026-12-31
- active: yes or no
- amount: decimal 10 to 500

The other kinds are uuid, first name, last name, phone, company, country, time, integer 1 to 100, word, sentence and one of red | green | blue. With the last one you write your own list, which is good for a status or a size.

The columns of a row fit together. The email of Priya Perez is priya.perez1@example.com. The domain example.com is reserved for examples, so a mail sent by mistake reaches nobody.

## The same data again

Write any word under Seed and the same word always gives the same rows. That makes a test repeatable, and a colleague who enters the word gets your table. Without a seed, every run is different.

## Why not copy real customers?

A copy of the production database on a laptop is one of the usual ways in which personal data gets lost, and privacy laws such as the GDPR and India's DPDP Act cover test systems as well. Invented rows avoid the problem.

They have a weakness too. They are tidier than life. Add some rows by hand: a name with an apostrophe, an empty field, a very long city, an emoji. Those are the ones that break forms.`,
	features: [
		"18 kinds of values, with ranges for numbers and dates",
		"Your own lists with one of a | b | c",
		"JSON or CSV with up to 10,000 rows",
		"A seed gives the same rows every time",
		"Names and emails in a row match each other",
	],
	howToUse: {
		name: "How to generate test data",
		steps: [
			{ name: "Write the columns", text: "One line each, as name: kind." },
			{ name: "Set the amount", text: "Fill in Rows and choose JSON or CSV." },
			{ name: "Add a seed", text: "Enter a word if you want to get the same rows later." },
			{ name: "Run it", text: "Press Run and download the file." },
		],
	},
	faqs: [
		{ question: "Are the people real?", answer: "No. First and last names are combined at random. A combination can by chance be the name of a real person." },
		{ question: "Can I import the rows into a database?", answer: "Yes. Save CSV and import it, or use the JSON to SQL converter for INSERT statements." },
		{ question: "Are the phone numbers real?", answer: "They are made for tests. Do not call them or send messages to them." },
		{ question: "Can I make related tables?", answer: "Use a number column as the key in both tables, with the same range." },
	],
	seoDescription: "Generate mock data as JSON or CSV with your own columns: names, emails, dates, amounts, lists. Up to 10,000 rows, repeatable with a seed word.",
};
