import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import WebsiteRankingCheckerTool from "@/components/tools/seo/WebsiteRankingCheckerTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Website Meta / SEO Inspector",
	description: "Inspect a public page's title, meta description, canonical, robots, Open Graph tags, headings and image alt coverage. A meta/SEO inspector — it does not fetch Google rankings or SERP positions.",
	route: "/website-ranking-checker",
	category: "seo",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/website-ranking-checker");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<WebsiteRankingCheckerTool />
		</ToolLayout>
	);
}
