import type { Metadata } from "next";
import { constructPageMetadata } from "@/seo/metadata";
import GuidePage from "../guide-page";

export const metadata: Metadata = constructPageMetadata({
	title: "How to Format JSON Properly Without Breaking It",
	description: "Check first, indent second, minify last. The errors that make JSON invalid, with examples, and the two ways a formatter can still change your data.",
	pathname: "/how-to-format-json-properly",
});

export default function Page() {
	return (
		<GuidePage
			slug="how-to-format-json-properly"
			name="How to Format JSON Properly (Without Breaking Data)"
			lead="Formatting only changes the space between the values. This guide covers what has to be right before that, and the two cases in which a tool changes more than space."
			opening={[
				"Formatted JSON has one key or value on each line, and everything inside a bracket is indented one step further. No program needs that. It is for people, who can then see at a glance which value belongs to which object.",
			]}
			sections={[
				{
					heading: "1. Check it",
					paragraphs: [
						"A formatter can only indent text it can read, so start with the [JSON validator](/json-validator). It names the line and column of a mistake. Correct the first one and check again, because one missing quote can cause several messages.",
						"These are the usual mistakes:",
					],
					items: [
						"A comma after the last item: `{\"a\": 1,}`. JavaScript accepts it, JSON does not.",
						"Single quotes: `{'a': 1}`. Keys and strings need double quotes.",
						"Keys without quotes: `{a: 1}`.",
						"Comments with `//` or `/* */`. Standard JSON has none. Some configuration files, such as tsconfig.json, are read by a program that allows them.",
						"Curly quotes, which appear when an example was copied from a document or a chat.",
						"A line break inside a string. Write it as `\\n`.",
						"`undefined`, `NaN` or a date without quotes. JSON knows only strings, numbers, `true`, `false`, `null`, objects and arrays.",
					],
					after: [
						"For a long file with many such errors, [JSON Repair](/json-repair) corrects the common ones. Read what it changed.",
					],
				},
				{
					heading: "2. Indent it",
					paragraphs: [
						"Paste the text into the [JSON formatter](/json-formatter) and choose 2 spaces, 4 spaces or tabs. Two spaces is what most JavaScript projects use. What counts is that a team uses one style, since a changed indentation marks every line as changed in Git.",
						"For example, `{\"id\":7,\"tags\":[\"a\",\"b\"]}` becomes seven lines: the two brackets of the object, the line with the id, the line that opens the tags, one line for each tag, and the closing bracket.",
					],
				},
				{
					heading: "3. Minify it only for sending",
					paragraphs: [
						"[JSON Minify](/json-minify) removes the space again. If your server already compresses its answers with gzip or Brotli, the gain is small, because repeated spaces compress very well. Keep the readable version in your repository.",
					],
				},
				{
					heading: "When a tool changes your data",
					items: [
						"Long numbers. JavaScript rounds whole numbers above 9,007,199,254,740,991, so an ID such as 12345678901234567890 can come out with different last digits. Our JSON formatter keeps such a number as it was written; many other tools do not. In your own API, send long IDs as strings.",
						"Duplicate keys. `{\"a\": 1, \"a\": 2}` is read without an error, and most programs keep only the last value.",
					],
					after: [
						"Sorting the keys is harmless for programs but makes a comparison with the old version harder. Compare two versions with the [JSON diff checker](/json-diff-checker), which goes by key and not by line.",
					],
				},
				{
					heading: "Format it in your editor or terminal",
					items: [
						"VS Code: open the file and choose Format Document (Shift + Alt + F on Windows, Shift + Option + F on a Mac).",
						"Terminal with jq: `jq . data.json`",
						"Terminal with Python: `python3 -m json.tool data.json`",
					],
				},
			]}
			faqs={[
				{ question: "Should I use 2 or 4 spaces?", answer: "Programs do not care. Take what your project already uses. For deeply nested data, 2 spaces keep the lines on the screen." },
				{ question: "Can formatting change a value?", answer: "Moving line breaks and spaces cannot. Reading and rewriting the numbers can, as described above, and so can a conversion to CSV or YAML." },
				{ question: "Is it safe to paste an API answer into a website?", answer: "Our JSON pages work inside your browser and do not send the text. Still, replace tokens and customer data first where you can, because clipboards and screenshots travel too." },
			]}
		/>
	);
}
