import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { type HubGroupPlan, groupHubTools } from "@/components/seo/hub-groups";
import { generateToolMetadata } from "@/lib/seo";
import { getAllToolsByCategory } from "@/lib/tools";

const DESCRIPTION =
	"Count words, change case, clean up pasted text, compare two versions, and convert Hindi fonts. Paste, copy the result and close the page.";

export const metadata = generateToolMetadata({
	name: "Text Tools",
	description: DESCRIPTION,
	route: "/text-tools",
	category: "utilities",
});

const GROUPS: HubGroupPlan[] = [
	{
		heading: "Count and check",
		blurb: "Limits, repeated words and how hard a text is to read.",
		routes: ["/word-counter", "/character-counter", "/sentence-counter", "/line-counter", "/word-frequency-counter", "/readability-score", "/text-analyzer", "/duplicate-word-finder", "/repeated-phrase-finder", "/string-length-calculator"],
	},
	{
		heading: "Clean up",
		blurb: "For text copied from a PDF, a mail or a table that arrived in the wrong shape.",
		routes: ["/text-cleaner", "/remove-line-breaks", "/remove-extra-spaces", "/remove-empty-lines", "/remove-duplicate-lines", "/whitespace-visualizer", "/smart-quotes", "/strip-html-tags", "/fancy-to-plain-text"],
	},
	{
		heading: "Change and sort",
		blurb: "Capitals, order of lines, and one word for another.",
		routes: ["/case-converter", "/title-case", "/sentence-case", "/camel-case", "/snake-case", "/kebab-case", "/find-replace", "/line-sorter", "/reverse-lines", "/shuffle-lines", "/line-numbers", "/comma-separator", "/text-repeater"],
	},
	{
		heading: "Compare and take out",
		blurb: "What changed between two versions, or only the numbers and tags of a text.",
		routes: ["/text-compare", "/markdown-diff", "/extract-numbers", "/extract-hashtags", "/extract-mentions"],
	},
	{
		heading: "Hindi typing",
		blurb: "Between Kruti Dev, Unicode and Hindi written in English letters.",
		routes: ["/kruti-dev-to-unicode", "/unicode-to-kruti-dev", "/hindi-typing-tool"],
	},
	{
		heading: "Markdown and HTML",
		blurb: "Write, tidy and convert.",
		routes: ["/online-markdown-editor", "/markdown-to-html", "/markdown-to-pdf", "/markdown-to-text", "/html-to-markdown", "/markdown-formatter", "/markdown-toc", "/markdown-link-extractor"],
	},
	{
		heading: "Letter styles for posts and names",
		blurb: "These use special characters that look like letters. Screen readers often read them badly, so use them for a word, not for a sentence.",
		routes: ["/fancy-text-generator", "/bold-text-generator", "/italic-text-generator", "/cursive-text-generator", "/small-caps-text", "/bubble-text", "/strikethrough-text", "/upside-down-text", "/text-reverser"],
	},
	{
		heading: "Applications",
		blurb: "Drafts to finish in your own words.",
		routes: ["/resume-ats-score-checker", "/cover-letter-generator", "/linkedin-headline-generator", "/internship-message-generator"],
	},
	{
		heading: "Subtitles",
		blurb: "Repair the timing, or keep only the words.",
		routes: ["/subtitle-time-shifter", "/subtitle-fps-retime", "/subtitle-to-text"],
	},
];

export default function TextHub() {
	const tools = getAllToolsByCategory("text");

	return (
		<>
			<CollectionPageJsonLd groupKey="text" name="Text Tools" description={DESCRIPTION} />
			<HubPage
				title="Text Tools — Count, Convert, Compare and Clean Text"
				description="Paste a text, get a count, a cleaner version or another format. The page does the work itself and does not send your text anywhere."
				route="/text-tools"
				tools={tools}
				groups={groupHubTools(tools, GROUPS, "More text tools")}
				badge="Text tools"
				includeSiteSchema={false}
				includeItemList={false}
				inLayoutMain
			>
				<HubProse title="Text from a PDF: three steps in the right order">
					<HubParagraph>
						First use Remove Line Breaks, because a PDF ends every printed line with one. Then remove extra spaces. Only
						after that count words or search for duplicates, since both go wrong while sentences are cut in the middle.
					</HubParagraph>
				</HubProse>
				<HubProse title="Kruti Dev or Unicode?">
					<HubParagraph>
						Kruti Dev is an old font that puts Hindi shapes on English keys, so without the font the text looks like random
						letters. Unicode is what phones, websites and search use. Convert to Unicode for anything online, and to Kruti
						Dev only when an office or a typing exam asks for it.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
