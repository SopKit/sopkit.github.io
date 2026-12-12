import { getAllToolsByCategory } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { generateToolMetadata } from "@/lib/seo";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";

export const metadata = generateToolMetadata({
	name: "Fun Generators",
	description: "Privacy-friendly, browser-based fun generators. Run secure local processing in your browser with local-first processing for most tools. Fast, safe, and free forever.",
	route: "/generators",
	category: "others",
});

export default function GeneratorsHub() {
	const tools = getAllToolsByCategory("generators");

	return (
		<>
			<CollectionPageJsonLd groupKey="generators" name="AI Generator Tools Collection" description="Suite of powerful free AI generator tools for images and voice." />
			<HubPage
				title="Generators — Bios, Captions, Letters and Creative Tools"
				description="Free generators for social bios and captions, business names, letters and receipts, colour palettes, memes, avatars and pixel art."
				route="/generators"
				tools={tools}
				badge="Generators"
				includeSiteSchema={false}
				includeItemList={false}
				inLayoutMain
			>
				<HubProse title="About the generators">
					<HubParagraph>
						Most generators build text or images from templates and the details you enter, entirely in your browser. Review and edit the output before you use it; it is a starting point, not finished copy.
					</HubParagraph>
					<HubParagraph>
						The AI image and AI voice generators send your prompt to an outside AI service to produce a result. Those pages say so before you start, and you should not include personal information in a prompt.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
