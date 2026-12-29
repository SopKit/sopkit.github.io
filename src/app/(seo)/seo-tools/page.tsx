import { getAllToolsByCategory } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { constructPageMetadata } from "@/seo/metadata";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";

export const metadata = constructPageMetadata({
	title: "SEO Tools: Meta Tags, Structured Data, Sitemaps",
	description: "Check titles, meta tags, headings, robots.txt, sitemaps and JSON-LD of your own pages, and see them as a search result or a shared link.",
	pathname: "/seo-tools",
});

export default function SeoHub() {
	const tools = getAllToolsByCategory("seo");

	return (
		<>
			<CollectionPageJsonLd groupKey="seo" name="Free SEO Tools Collection" description="Tools for meta tags, link previews, structured data, robots.txt, sitemaps and keyword counts." />
			<HubPage
				title="SEO Tools — Meta Tags, Structured Data and Sitemaps"
				description="Write titles and tags, see how a page looks as a search result or a shared link, and check JSON-LD, robots.txt and sitemaps for faults."
				route="/seo-tools"
				tools={tools}
				badge="SEO tools"
				includeSiteSchema={false}
				includeItemList={false}
				inLayoutMain
			>
				<HubProse title="What these SEO tools cover">
					<HubParagraph>
						These pages deal with your own site: titles and descriptions measured in pixels, meta, Open Graph and Twitter card tags, JSON-LD, robots.txt, sitemaps and headings. None of them shows rankings, search volume or backlinks.
					</HubParagraph>
					<HubParagraph>
						The Meta Tag Checker can load a live address through our server, because a browser may not read other websites directly. The other pages work on what you type or paste.
					</HubParagraph>
					<HubParagraph>
						They are not a replacement for Search Console data. Use them to prepare and check pages, then confirm results with your search engine&apos;s own reports.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
