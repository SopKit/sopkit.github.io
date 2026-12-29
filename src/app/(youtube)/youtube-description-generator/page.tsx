import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import YoutubeDescriptionGeneratorTool from "@/components/tools/generators/YoutubeDescriptionGeneratorTool";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "YouTube Description Generator",
	description: "Build a YouTube description from your summary, chapters, links and credits. Checks the chapter rules, clickable links and 5,000 characters.",
	route: "/youtube-description-generator",
	category: "youtube",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/youtube-description-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<>
			<ToolLayout breadcrumbs={[]} tool={tool} showHireMe={true}>
				<YoutubeDescriptionGeneratorTool />
			</ToolLayout>
		</>
	);
}
