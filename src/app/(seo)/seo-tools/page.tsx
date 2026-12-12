import { getAllToolsByCategory } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { generateToolMetadata } from "@/lib/seo";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";

export const metadata = generateToolMetadata({
	name: "SEO Tools",
	description: "Privacy-friendly, browser-based SEO Tools. Run secure local processing in your browser with local-first processing for most tools. Fast, safe, and free forever.",
	route: "/seo-tools",
	category: "seo",
});

export default function SeoHub() {
	const tools = getAllToolsByCategory("seo");

	return (
		<>
			<CollectionPageJsonLd groupKey="seo" name="Free SEO Tools Collection" description="A complete suite of free SEO tools for keyword research, backlink analysis, and website auditing." />
			<HubPage
				title="SEO Tools — Meta Tags, Previews and Keyword Density"
				description="Generate meta tags, titles, Open Graph and Twitter cards, check keyword density and run a quick on-page review of a URL."
				route="/seo-tools"
				tools={tools}
				badge="SEO tools"
				includeSiteSchema={false}
				includeItemList={false}
				inLayoutMain
			>
				<HubProse title="What these SEO tools cover">
					<HubParagraph>
						These are on-page helpers: write titles and descriptions within length limits, generate meta, Open Graph and Twitter card tags, and check how often a keyword appears in your copy.
					</HubParagraph>
					<HubParagraph>
						Tools that inspect a live URL have to fetch that page, so they contact the site you enter; tools that generate tags work only on what you type. Each tool page explains which applies.
					</HubParagraph>
					<HubParagraph>
						They are not a replacement for Search Console data. Use them to prepare and check pages, then confirm results with your search engine&apos;s own reports.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
