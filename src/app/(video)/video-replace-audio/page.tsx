import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Replace Video Audio",
	description: "Swap the video soundtrack with a local audio file. Free Replace Video Audio on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/video-replace-audio",
	category: "video",
});

export default function ToolPage() {
	const tool = getToolByRoute("/video-replace-audio");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="video-replace-audio" />
		</ToolLayout>
	);
}
