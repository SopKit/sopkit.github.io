import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Video Metadata",
	description: "Duration, resolution and frame preview. Free Video Metadata on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/video-inspector",
	category: "video",
});

export default function ToolPage() {
	const tool = getToolByRoute("/video-inspector");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="video-inspector" />
		</ToolLayout>
	);
}
