import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a name or a phrase and get it in snake_case: small letters with an underscore between the words. "Unit Price" becomes unit_price and getUserID becomes get_user_id. Every line of a list is converted on its own.

## How it finds the words

Spaces, hyphens, dots and slashes separate words, and so does a capital after a small letter. Runs of capitals are the hard part. The tool treats them as one word and gives the last capital to the word that follows:

- XMLHttpRequest becomes xml_http_request
- HTML5 Parser becomes html5_parser
- price (USD) becomes price_usd
- don't stop becomes dont_stop
- Café Menü becomes café_menü, or cafe_menu with Remove accents

Numbers stay attached to the word before them, so html5 is one word. If your project writes html_5, switch on Underscore before and after numbers.

## snake_case and CONSTANT_CASE

The second tab writes the same words in capitals: MAX_RETRY_COUNT. In Python that form marks a constant, while variables, functions and modules use small letters. Rust follows the same split. In shell scripts, capitals are the custom for environment variables.

## Database columns

PostgreSQL turns every name without quotation marks into small letters. A column created as orderDate is therefore stored as orderdate, and "orderDate" in quotes fails later because that name does not exist. Snake case avoids the trap, because order_date is the same in small letters with or without quotes. That is the main reason it is common for tables and columns.

A column name that starts with a digit, such as 2024_total, is allowed by few databases without quotes and by no common programming language as a variable. The tool does not add a letter in front, so look at names like that yourself.

## Converting a header row

Copy the first row of a spreadsheet, paste it and put each name on its own line. Convert, then paste the result back. For a whole CSV file, the CSV cleaner can rename all columns to snake_case in one step and keep the data below.`,
	features: [
		"Splits camelCase, PascalCase and runs of capitals such as XMLHttpRequest",
		"Converts a list, one name on each line",
		"CONSTANT_CASE on a second tab",
		"Optional underscore around numbers",
		"Accented letters can stay or lose their accents",
	],
	howToUse: {
		name: "How to convert a name to snake_case",
		steps: [
			{ name: "Enter the names", text: "Type or paste them into the first box, one on each line." },
			{ name: "Choose the form", text: "Stay on snake_case or open the CONSTANT_CASE tab." },
			{ name: "Set the details", text: "Switch on Remove accents if the names go into code, and the number option if your project separates digits." },
			{ name: "Copy", text: "Press Copy result." },
		],
	},
	faqs: [
		{ question: "What is snake_case used for?", answer: "Variable and function names in Python and Rust, column names in databases, and keys in many web APIs." },
		{ question: "What is the difference between snake_case and kebab-case?", answer: "The sign between the words. Kebab-case uses a hyphen, which most programming languages read as a minus, so it is used in web addresses and CSS and not for variables." },
		{ question: "How is an abbreviation like ID handled?", answer: "It counts as one word. userID becomes user_id and not user_i_d." },
		{ question: "Can it convert back to camelCase?", answer: "Not on this page. The camel case converter accepts snake_case names." },
		{ question: "Does it rename variables inside my code?", answer: "No. It converts names, not programs. Renaming inside code belongs to the refactoring command of your editor." },
	],
	seoDescription: "Convert names and phrases to snake_case or CONSTANT_CASE, one per line. Splits getUserID and XMLHttpRequest correctly and can remove accents.",
};
