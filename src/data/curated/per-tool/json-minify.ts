import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Indented JSON is made for people. A program reads the same data without the spaces and line breaks, and the file gets smaller. This page removes them and leaves every value as it was.

The result appears while you type. Below it you see the size in bytes before and after.

## What is removed and what stays
Only the white space between the values goes. Spaces inside a text stay, and so do escapes such as \\u00e9. The sample on the page goes from 166 to 126 bytes, which is 24.1% less. How much you save depends on the indentation: deep structures with short values gain most.

Numbers are copied digit by digit. That matters more than it sounds. Many small tools read JSON with the number type of the browser and write 12345678901234567890 back as 12345678901234567000, or turn 24.50 into 24.5. Here both come out the way they went in.

## When it is worth it
- A value for an environment variable or a command, which must be on one line
- Test data and configuration that is part of a web page
- JSON stored in a database column with a limited size

For answers of a web server, turn on gzip or Brotli first. They shrink the repeated names and the spaces as well, so minified JSON is then only a little smaller than indented JSON.`,
	features: [
		"Removes only spaces and line breaks between values",
		"Keeps long numbers and zeros at the end of decimals",
		"Shows bytes before and after and the saving in percent",
		"Checks the JSON and names the line and column of the first fault",
		"Opens files up to 20 MB and saves the result as minified.json",
	],
	howToUse: {
		name: "How to minify JSON",
		steps: [
			{ name: "Add the JSON", text: "Paste it or open a file with the end .json, .geojson or .webmanifest." },
			{ name: "Look at the size", text: "The line below the result shows the bytes before and after." },
			{ name: "Take the result", text: "Copy it or download minified.json." },
		],
	},
	faqs: [
		{ question: "Does minified JSON hold the same data?", answer: "Yes. The order of the keys, all values and all digits are the same. Only the layout is gone." },
		{ question: "Can I get the indented form back?", answer: "Yes. Paste the short form into the JSON formatter. Comments cannot come back, but JSON does not allow them in the first place." },
		{ question: "Why is my file with comments refused?", answer: "Comments and commas after the last item belong to JSONC and JSON5, not to JSON. The JSONC to JSON tool removes them." },
		{ question: "What if a key appears twice in one object?", answer: "Most programs keep only the last value. The JSON validator points such keys out." },
	],
	seoDescription: "Remove spaces and line breaks from JSON without touching a single digit. Shows bytes before and after, names the line of a fault, saves the file.",
};
