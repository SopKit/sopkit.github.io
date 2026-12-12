import { getAllToolsByCategory } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { generateToolMetadata } from "@/lib/seo";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";

export const metadata = generateToolMetadata({
	name: "Developer Tools",
	description: "Privacy-friendly, browser-based Developer Tools online. Run secure local processing in your browser with local-first processing for most tools. Fast, safe, and free forever.",
	route: "/developer-tools",
	category: "others",
});

export default function DeveloperHub() {
	const tools = getAllToolsByCategory("developer");

	return (
		<>
			<CollectionPageJsonLd groupKey="developer" name="Free Developer Tools Collection" description="Essential suite of free online developer utilities for JSON, Base64, and JWT operations." />
			<HubPage
				title="Developer Tools — Format, Convert, Encode and Test"
				description="Formatters, minifiers and converters for JSON, YAML, XML, CSV, HTML, CSS and JavaScript, plus number-base converters, JWT decoding and API key checks."
				route="/developer-tools"
				tools={tools}
				badge="Developer tools"
				includeSiteSchema={false}
				includeItemList={false}
				inLayoutMain
			>
				<HubProse title="About the developer tools">
					<HubParagraph>
						Formatters and minifiers handle JSON, SQL, XML, HTML, CSS and JavaScript. Converters move data between JSON, YAML, XML, CSV and TSV, and between binary, octal, decimal, hex and text.
					</HubParagraph>
					<HubParagraph>
						Formatting, conversion and decoding run in your browser, so pasted code and data stay on your device. The API key testers are the exception: they send your key to the provider you choose to check it, so use a restricted or test key.
					</HubParagraph>
					<HubParagraph>
						Everything is free and needs no account or API key of ours.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
