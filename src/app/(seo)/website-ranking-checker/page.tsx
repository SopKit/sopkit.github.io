import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import WebsiteRankingCheckerTool from "@/components/tools/seo/WebsiteRankingCheckerTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Website Ranking Checker",
	description: "Private Website Ranking Checker: privately validate website data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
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
