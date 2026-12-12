import { getAllToolsByCategory } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { generateToolMetadata } from "@/lib/seo";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";

export const metadata = generateToolMetadata({
	name: "Text Tools",
	description: "Private Text Tools: privately convert web data entirely in your browser. browser-based sandbox — most tools process on-device, no AI training on your files. Unlike tools that sell your data, most SopKit tools process on-device. Free, instant, and secure.",
	route: "/text-tools",
	category: "utilities",
});

export default function TextHub() {
	const tools = getAllToolsByCategory("text");

	return (
		<>
			<CollectionPageJsonLd groupKey="text" name="Text Tools" description="A collection of free online text utilities for sorting, cleaning, and formatting content." />
			<HubPage
				title="Text Tools — Count, Convert, Compare and Clean Text"
				description="Word counters, case converters, line sorters, text comparison, Markdown converters and Hindi script helpers that work on the text you paste."
				route="/text-tools"
				tools={tools}
				badge="Text tools"
				includeSiteSchema={false}
				includeItemList={false}
				inLayoutMain
			>
				<HubProse title="Choosing a text tool">
					<HubParagraph>
						For counting and checking, start with the word counter, word frequency counter or string length calculator. To tidy text, use remove duplicate lines, remove line breaks, line sorter or the case converter.
					</HubParagraph>
					<HubParagraph>
						Text compare highlights differences between two versions, and the Markdown tools convert to HTML, PDF or plain text. The Kruti Dev, Unicode and Hinglish tools convert between Hindi typing formats.
					</HubParagraph>
					<HubParagraph>
						These tools run in your browser on the text you paste, and nothing you type is stored by the page.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
