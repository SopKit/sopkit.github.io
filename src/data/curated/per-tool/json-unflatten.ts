import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Rebuild nested JSON from flat paths. "project.name" and "project.tags[0]" become an object project with a name and a list. This is the reverse of flattening.

## Paths it reads

Dot paths with positions in brackets, such as users[0].name, and JSON Pointers, such as /users/0/name. Auto looks at the paths: if all of them start with a slash, they are read as pointers. Set the format yourself if your keys begin with a slash for another reason.

A key that contains a dot has to be written as ["a.b"], the way the flatten tool does it. Otherwise a.b always means b inside a.

## When paths do not fit together

"a": 2 and "a.b": 1 cannot both be true, since a would be a number and an object. The tool stops and names the path. Another case are gaps in lists. With items[0] and items[2] but no items[1], nobody knows what belongs in the middle, so the tool asks for complete positions starting at 0.

## Uses

- Environment files and property files with keys like server.port=8080, once they are written as JSON
- Translation files that a translator worked on in flat form
- A row from a spreadsheet with columns such as address.city
- Results of a search tool that prints paths

Values keep their type. "8080" in quotation marks stays a text, and 8080 stays a number. If your source has only texts, correct the types before you use the result, or the program that reads it may refuse "true" where it wants true.`,
	features: [
		"Reads dot paths and JSON Pointers",
		"Rebuilds lists from positions",
		"Names paths that contradict each other",
		"Keeps types and long numbers",
		"Detects the path format by itself",
	],
	howToUse: {
		name: "How to unflatten JSON",
		steps: [
			{ name: "Paste the flat object", text: "Keys are paths, values are the contents." },
			{ name: "Check the format", text: "Leave it on Auto in most cases." },
			{ name: "Run it", text: "Press Run JSON Unflatten." },
			{ name: "Read a message", text: "If paths clash, correct the one that is named." },
		],
	},
	faqs: [
		{ question: "Do I have to paste an object?", answer: "Yes, one with a pair of path and value for each entry." },
		{ question: "Can it read a .env file?", answer: "Not directly. Turn it into JSON first." },
		{ question: "Can I write tags.0 for the first entry?", answer: "Write positions in brackets: tags[0]. The form tags.0 is refused, because it could mean a key called 0." },
		{ question: "Is the order kept?", answer: "Yes, keys appear in the order in which the paths introduce them." },
	],
	seoDescription: "Unflatten JSON: rebuild nested objects and lists from dot paths such as user.tags[0] or JSON Pointers, with clear messages for paths that clash.",
};
