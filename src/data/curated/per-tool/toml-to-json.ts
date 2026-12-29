import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert TOML to JSON. Tables become objects, so you can see at once which key belongs where, and use the data in a script or a tool that knows only JSON.

## Example

[project]
name = "SopKit"
local = true

becomes {"project":{"name":"SopKit","local":true}}, laid out over several lines.

## Dates

TOML has real dates and times, and JSON has none. 1979-05-27 becomes the text "1979-05-27", a time "07:32:00", and a full time stamp keeps its zone: "1979-05-27T07:32:00Z". A program that reads the JSON has to turn these texts back into dates.

## Numbers

Whole numbers are written in full, up to the 64 bits TOML allows. That is worth mentioning, because JavaScript rounds anything beyond 9007199254740991. Hexadecimal numbers such as 0xff become 255, since JSON has only decimal ones. inf and nan have no counterpart in JSON, and the tool stops with a message.

Comments are dropped, so keep the TOML file as your source and create the JSON from it whenever you need it.

## Uses

- Reading the version from a pyproject.toml in a shell script with jq
- Finding out why a program ignores a setting: in the JSON you see that the key sits in the wrong table
- Moving a configuration to a system that wants JSON
- Comparing two TOML files whose tables stand in a different order, by converting both and using the JSON comparison`,
	features: [
		"Tables and lists of tables become objects and arrays",
		"Dates and times as text with their zone",
		"Long whole numbers without rounding",
		"Hex, octal and binary numbers become decimal",
		"Stops at inf and nan",
	],
	howToUse: {
		name: "How to convert TOML to JSON",
		steps: [
			{ name: "Paste the file", text: "Whole files work best." },
			{ name: "Run it", text: "Press Run TOML to JSON." },
			{ name: "Check the structure", text: "Look whether each key is inside the object you expect." },
			{ name: "Save", text: "Copy it or download result.json." },
		],
	},
	faqs: [
		{ question: "What does [[table]] become?", answer: "An entry in a list. Each heading with double brackets adds one." },
		{ question: "Can I convert back?", answer: "Yes, with JSON to TOML. Comments and dates as a type are lost on the way." },
		{ question: "How do I do it in Python?", answer: "tomllib reads TOML from version 3.11 on, and json.dumps with default=str writes the JSON." },
		{ question: "Why are the keys with dots nested?", answer: "a.b = 1 is short for a table a with the key b." },
	],
	seoDescription: "Convert TOML to JSON with nested tables, dates as text and long numbers without rounding. Useful for pyproject.toml, Cargo.toml and jq.",
};
