import { getAllToolsByCategory } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";

export const metadata = generateToolMetadata({
  name: "Extraction Tools",
  description: "Extract URLs, emails, domains, IP addresses, HTML links, images, metadata, JSON values, regex matches, and CSV columns locally.",
  route: "/extraction-tools",
  category: "extraction",
});

export default function ExtractionHub() {
	const tools = getAllToolsByCategory("extraction");

	return (
		<>
			<CollectionPageJsonLd groupKey="extraction" name="Extraction Tools" description="Free browser-based tools for extracting structured data from text, HTML, JSON, regex, and CSV." />
			<HubPage
				title="Extraction Tools — Pull Data Out of Text, HTML and CSV"
				description="Extract URLs, emails, phone numbers, IP addresses, domains, HTML links, images and metadata, JSON values, regex matches and CSV columns from data you paste."
				route="/extraction-tools"
				tools={tools}
				badge="Extraction tools"
				note="These extraction tools run locally in your browser on the text you paste. No sign-up required."
				includeSiteSchema={false}
				includeItemList={false}
			>
				<HubProse title="Extraction tools for common data workflows">
					<HubParagraph>
						Use the URL and domain extractors to turn copied text into clean link inventories. Email, phone and IP extraction turns logs and documents into structured lists without writing a script.
					</HubParagraph>
					<HubParagraph>
						For web research and SEO, the HTML extractors inspect anchors, image sources, canonical URLs, metadata, Open Graph and Twitter cards, and headings. JSONPath handles nested objects and arrays, and the regex extractor shows capture groups and match positions.
					</HubParagraph>
					<HubParagraph>
						Each tool follows the same workflow: paste or open data, configure only what you need, extract, review, then copy or export the result.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
