import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import YoutubeTitleGeneratorTool from "@/components/tools/generators/YoutubeTitleGeneratorTool";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "YouTube Title Generator",
	description: "Turn your topic into up to twenty YouTube titles with matching thumbnail words. Fixed patterns, no AI, each counted against 100 characters.",
	route: "/youtube-title-generator",
	category: "youtube",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/youtube-title-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<>
			<ToolLayout breadcrumbs={[]} tool={tool} showHireMe={true}>
				<YoutubeTitleGeneratorTool />
			</ToolLayout>
		</>
	);
}
