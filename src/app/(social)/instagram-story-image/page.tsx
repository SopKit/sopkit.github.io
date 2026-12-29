import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Instagram Story (1080×1920)",
	description: "Stories and Reels covers with safe areas. Free Instagram Story (1080×1920) on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/instagram-story-image",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/instagram-story-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="instagram-story-image" />
		</ToolLayout>
	);
}
