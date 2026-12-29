import type { Metadata } from "next";
import { constructPageMetadata } from "@/seo/metadata";
import GuidePage from "../guide-page";

export const metadata: Metadata = constructPageMetadata({
	title: "Top 10 JSON Tools Online and When to Use Each",
	description: "Formatter, validator, repair, viewer, diff, JSONPath, CSV, YAML, TypeScript and Schema: ten free JSON tools, what each is for and what each one misses.",
	pathname: "/top-10-json-tools-online",
});

export default function Page() {
	return (
		<GuidePage
			slug="top-10-json-tools-online"
			name="Top 10 JSON Tools Online for Faster Developer Workflows"
			lead="Ten jobs, ten pages, all on SopKit. The order is the one in which you usually need them: read, check, compare, convert."
			opening={[
				"This is a list of our own tools, not a test of the whole market. For each one you find the moment it helps and the thing it does not do. For work you repeat, the command-line program jq does most of this in one line and can be part of a script.",
			]}
			sections={[
				{
					heading: "1. JSON Formatter",
					paragraphs: ["[Open the formatter](/json-formatter) when an API answer arrives as one long line. It indents the text, shows it as a tree or a table, and also reads JSON Lines files with one value per line if you tick that box. Long numbers stay as they are written."],
				},
				{
					heading: "2. JSON Validator",
					paragraphs: ["[The validator](/json-validator) answers one question: is this JSON, and if not, where does it break? It checks the grammar. Whether a field is missing or has the wrong type is a matter for number 10."],
				},
				{
					heading: "3. JSON Repair",
					paragraphs: ["[Repair](/json-repair) fixes trailing commas, single quotes and similar slips, which is handy for a reply from a language model. It has to guess in places, so compare the result with the original."],
				},
				{
					heading: "4. JSON Viewer",
					paragraphs: ["[The viewer](/json-viewer) is for large documents you do not know yet. Fold the branches you do not need and look at one level at a time."],
				},
				{
					heading: "5. JSON Diff Checker",
					paragraphs: ["[The diff checker](/json-diff-checker) compares two documents by key, so the order of the keys does not matter. It also marks a number that has become a string. The order of a list does matter, because items are compared by their position. If they have an ID, enter the name of that field, and items with the same ID are compared instead."],
				},
				{
					heading: "6. JSONPath Tester",
					paragraphs: ["[The JSONPath page](/json-path-extractor) pulls values out of a deep structure, for example `$.orders[*].total`, and can list every path in the document. Use it to find the path before you write it into your code."],
				},
				{
					heading: "7. JSON to CSV, and back",
					paragraphs: ["[JSON to CSV](/json-to-csv-converter) is for colleagues who work in Excel, and [CSV to JSON](/csv-to-json-converter) for the way back. A table is flat, so nested lists do not fit into it well. Convert the part you need, not the whole answer."],
				},
				{
					heading: "8. JSON to YAML, and back",
					paragraphs: ["[JSON to YAML](/json-to-yaml-converter) helps when an example is in JSON and your Kubernetes or GitHub Actions file is in YAML. [YAML to JSON](/yaml-to-json-converter) is a good way to see how a YAML file is really read, for instance whether a version number became a decimal number."],
				},
				{
					heading: "9. JSON to TypeScript",
					paragraphs: ["[JSON to TypeScript](/json-to-typescript) writes interfaces from a sample. Give it a list with several real items: a field that some of them lack gets a question mark. What never shows up in your sample, such as a field that is null only now and then, you have to add yourself."],
				},
				{
					heading: "10. JSON Schema",
					paragraphs: ["[JSON to JSON Schema](/json-to-json-schema) makes a first schema from an example, and the [schema validator](/json-schema-validator) checks other documents against it. Go through the required fields by hand, because the generator cannot know which ones may be absent."],
				},
				{
					heading: "Which one first?",
					items: [
						"The program says \"Unexpected token\": the validator.",
						"It worked yesterday: the diff checker, with yesterday's answer on the other side.",
						"You have to explain the data to somebody: the viewer, or the CSV version.",
						"You start to write code against an API: TypeScript or Schema.",
					],
				},
			]}
			faqs={[
				{ question: "Is my JSON sent to a server?", answer: "No, these pages read it inside your browser. Before you paste production data into any website, ours included, take out tokens and personal details." },
				{ question: "How large may a file be?", answer: "There is no fixed limit. A few megabytes are comfortable. With files of a hundred megabytes and more, a browser tab becomes slow, and jq in a terminal is the better tool." },
				{ question: "Do I need these if my editor formats JSON?", answer: "For formatting, no. The diff by key, the paths, the CSV version and the schema are what most editors do not offer without a plugin." },
			]}
		/>
	);
}
