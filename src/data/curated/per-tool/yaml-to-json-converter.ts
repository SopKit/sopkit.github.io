import type { ManualToolContent } from "../../tool-manual-content";

// YAML 1.2.2 (yaml.org/spec/1.2.2), YAML 1.1 types (yaml.org/type/int.html, bool.html).
// Kubernetes API reference, volume defaultMode: JSON requires decimal values for mode bits.
export const content: ManualToolContent = {
	whatItIs: `Paste a YAML file and get the JSON a program would see. Anchors are filled in, block text becomes one string with line breaks, and comments are dropped, since JSON has none. A mistake in the YAML is reported with its line and column.

It is also the quickest way to find out what an unclear piece of YAML means. JSON puts quotation marks around text and none around numbers, so there is no room for doubt.

## The values that surprise people

YAML guesses the type of anything without quotation marks, and two versions of the rules are in use.

- region: no is the text "no" in YAML 1.2. In YAML 1.1 it is false.
- mode: 0644 is the number 644 in YAML 1.2 and 420, the octal reading, in YAML 1.1.
- time: 12:30 is text in 1.2 and the number 750 in 1.1, which counts in sixties.
- version: 3.10 is a number in both. The JSON here keeps it as 3.10, but most programs that read it turn it into 3.1.

The tool follows 1.2 and lists every value that 1.1 would read in another way, with its line. Use the YAML 1.1 rules switches to the older reading. For Kubernetes files and anything that goes through PyYAML that is the right choice: a volume with defaultMode: 0644 has to arrive in JSON as 420. The lasting cure is quotation marks around text such as "no" and "3.10".

## Anchors, merges and long text

With base: &b and later <<: *b, the keys of base are copied to the second place, and a key written there wins over the copied one. In the sample, live receives retries: 2 in this way.

A block that starts with | keeps its line breaks. One that starts with > joins the lines with spaces, and an empty line becomes a break. |- drops the last line break, and |+ keeps all of them.

## What gets lost

- Comments, and the names of anchors.
- Tags. CloudFormation's !Ref Name becomes only "Name", and a note lists the tags that were dropped. Such a template no longer works after conversion.
- The order of keys that are whole numbers. They move to the front, as in every JavaScript object.
- .inf and .nan, which JSON cannot write. They become null.

Dates stay text in the form you wrote them, and numbers longer than 16 digits keep all their digits. A file with several documents separated by --- becomes a list with one entry for each.`,
	features: [
		"Lists the values that YAML 1.1 and 1.2 read differently, with line numbers",
		"Switch between both rule sets",
		"Anchors, aliases, merge keys and block text",
		"Several documents in one file become a list",
		"Long numbers and decimals such as 1.10 keep their digits",
		"Errors with line and column for tabs, double keys and wrong indentation",
		"Opens .yaml and .yml files up to 25 MB",
	],
	howToUse: {
		name: "How to convert YAML to JSON",
		steps: [
			{ name: "Paste or open the YAML", text: "Use the YAML text box, or drop a file while the sample or an empty box is shown." },
			{ name: "Read the notes", text: "They stand under JSON result and point out values, tags and comments that need a look." },
			{ name: "Choose the rules", text: "Turn on Use the YAML 1.1 rules if your program reads yes as true." },
			{ name: "Take the JSON", text: "Set Indentation to two spaces, four spaces or one line, then press Copy JSON or Download .json." },
		],
	},
	faqs: [
		{ question: "Is JSON valid YAML?", answer: "Yes, YAML 1.2 was made so that JSON files can be read as YAML. Pasting JSON here gives the same data back." },
		{ question: "Why is my yes or no in quotation marks?", answer: "In YAML 1.2 only true and false are truth values, so yes is plain text. The YAML 1.1 switch changes that." },
		{ question: "What does \"Tabs are not allowed as indentation\" mean?", answer: "YAML indents with spaces only. Replace the tab at the start of the named line by spaces." },
		{ question: "Why does it say that map keys must be unique?", answer: "The same key stands twice on one level. Many parsers silently keep the last one, which hides a mistake, so this page stops instead." },
		{ question: "Can I convert a file with passwords in it?", answer: "The conversion runs in the browser and the text is not sent anywhere. Replacing secrets before pasting them into any website is still the better habit." },
	],
	seoDescription: "Convert YAML to JSON with anchors, block text and several documents. Lists values such as no and 0644 that YAML 1.1 and 1.2 read differently.",
};
