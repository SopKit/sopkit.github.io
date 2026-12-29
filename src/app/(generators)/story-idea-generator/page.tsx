import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import StoryIdeaGenerator from "@/components/tools/generators/StoryIdeaGenerator";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Story Idea Generator",
	description: "Get story ideas with a character, place, problem, obstacle and turn in eight genres. Keep the parts you like and change the rest. 18,432 mixes per genre.",
	route: "/story-idea-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/story-idea-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<StoryIdeaGenerator />
		</ToolLayout>
	);
}
