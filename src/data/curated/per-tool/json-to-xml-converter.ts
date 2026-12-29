import type { ManualToolContent } from "../../tool-manual-content";

// Names: XML 1.0 (w3.org/TR/xml), section 2.3. Namespaces: w3.org/TR/xml-names.
export const content: ManualToolContent = {
	whatItIs: `JSON and XML do not map onto each other one to one, so a converter has to follow a few conventions. These are the ones used here, and the options above the result change most of them.

- A key becomes an element: { "city": "Pune" } is <city>Pune</city>.
- A list becomes a repeated element with the name of its key. There is no wrapper around it.
- A key that starts with @ becomes an attribute of its parent.
- The key #text holds the text of an element that also has attributes.
- null, empty text and empty lists become an empty element such as <note/>.

The sample shows all of it. "@id": "1001" turns into <order id="1001">, and the list "line" gives two <line> elements.

## Root element

XML needs exactly one outer element. If your JSON has one outer key, that key is used. If it has several, or if it is a list, everything is put into the tag you enter under Root tag. The entries of a list without a name get the tag from Tag for items without a name, so [1, 2] becomes <root><item>1</item><item>2</item></root>.

## Names XML does not allow

JSON keys may be anything. XML names may not start with a digit, a hyphen or a dot, may not contain spaces, and names that begin with xml are reserved. The tool replaces wrong characters by an underscore or puts one in front: "1st" becomes _1st and "first name" becomes first_name. Every change is listed under the result, because the program that receives the file has to know about it.

## SOAP and other namespaces

Declare a namespace with an attribute key: "@xmlns:soap": "http://schemas.xmlsoap.org/soap/envelope/" on the outer object. Keys such as "soap:Body" then work as they stand. If a prefix is used without a declaration, a note names it, since most parsers reject such a file.

## Escaping and types

&, < and > in text are written as &amp;, &lt; and &gt;, and quotation marks inside attributes as &quot;. Numbers are copied digit by digit, so 1.10 and a 20-digit ID stay as they are.

XML has no types. The number 5 and the text "5" look the same afterwards, and so do null and "". Converting back does not restore the difference, and a list with a single entry comes back as a single value. If you need a round trip, keep the JSON.`,
	features: [
		"Attributes from @ keys and mixed text from #text",
		"Your own root tag and item tag",
		"Namespace declarations with @xmlns, and a warning for undeclared prefixes",
		"List of all names that had to be changed",
		"Escapes &, <, > and quotation marks, and replaces control characters",
		"Indented by two or four spaces, or on one line",
	],
	howToUse: {
		name: "How to convert JSON to XML",
		steps: [
			{ name: "Enter the JSON", text: "Paste it into JSON text or open a .json file. A syntax error is shown with its line and column." },
			{ name: "Name the outer tag", text: "Fill in Root tag if your JSON is a list or has several outer keys." },
			{ name: "Set attributes", text: "Leave Keys that start with @ become attributes on, or turn it off to get elements only." },
			{ name: "Check the notes and copy", text: "Read what was renamed, then press Copy XML or Download .xml." },
		],
	},
	faqs: [
		{ question: "How do I write an attribute in JSON?", answer: "Put @ in front of the key, next to the other keys of that element: { \"book\": { \"@isbn\": \"123\", \"title\": \"Tea\" } }." },
		{ question: "Why is there no element around my list?", answer: "The usual form in XML is to repeat the element. For a wrapper, nest the list: { \"lines\": { \"line\": [1, 2] } }." },
		{ question: "Can I get CDATA sections?", answer: "No. Text is escaped instead, which means the same to every XML parser." },
		{ question: "Does it check the result against a schema?", answer: "No. The XML is well formed, but whether an XSD accepts the names and their order depends on that schema." },
		{ question: "Can I use it for a sitemap or an RSS feed?", answer: "Yes, if the JSON has the structure of the target, for example urlset with a list called url and an @xmlns key." },
	],
	seoDescription: "Convert JSON to XML with attributes, namespaces and your own root tag. Lists every key that had to be renamed because XML does not allow it.",
};
