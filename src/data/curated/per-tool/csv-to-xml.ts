import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert a CSV into XML with one element for each row. The column names become tags, or attributes of a neutral tag if they do not suit as tag names.

## Two shapes

Column names as tags is easy to read:

<row>
  <id>1</id>
  <name>Ada</name>
</row>

XML names may not contain spaces and may not begin with a digit. First Name is therefore written as First_Name and 2nd as _2nd.

Cell tags with a name attribute keeps the headings as they are: <cell name="First Name">Ada</cell>. Choose it if the original headings matter, or if a style sheet should treat all cells in one way.

The names of the outer tag and of the tag for each row can be set. An import usually prescribes them, for example <products> and <product>.

## Signs in the data

& < and > are written as &amp; &lt; and &gt;. This happens on its own, so do not replace them before you convert, or readers will see &amp;amp;. An empty cell becomes an empty element. All values are text, since XML has no numbers without a schema.

## If the target rejects the file

Most systems expect a certain structure: attributes in place of tags, several levels, a namespace. A plain CSV has only two levels, so this converter cannot guess such a form. Ask for a sample file and compare it. For structures with several levels, an XSLT style sheet applied to this result is the usual way.

The file starts with an XML declaration and uses UTF-8.`,
	features: [
		"Column names as tags or as attributes",
		"Own names for the outer tag and the rows",
		"Turns unsuitable headings into valid names",
		"Escapes special signs",
		"UTF-8 with an XML declaration",
	],
	howToUse: {
		name: "How to convert CSV to XML",
		steps: [
			{ name: "Add the data", text: "Open a CSV or paste it with its header row." },
			{ name: "Set the names", text: "Fill in Outer tag and Tag for each row." },
			{ name: "Choose the shape", text: "Tags for simple headings, attributes for headings with spaces." },
			{ name: "Run it", text: "Press Run CSV to XML and save table.xml." },
		],
	},
	faqs: [
		{ question: "Is the result valid XML?", answer: "It is well-formed. Whether it is valid depends on the schema of the target." },
		{ question: "Can Excel open it?", answer: "Yes. Excel reads such a file as a table." },
		{ question: "What happens with accents in a heading?", answer: "They are allowed in XML names and stay." },
		{ question: "Can I turn XML into CSV?", answer: "Convert XML to JSON first and then JSON to CSV." },
	],
	seoDescription: "Convert CSV to well-formed XML. Column names become tags or attributes, the row and root tags can be named and special signs are escaped.",
};
