import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Remove Audio from Video",
	description: "A silent copy of your video. Free Remove Audio from Video on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/mute-video",
	category: "video",
});

export default function ToolPage() {
	const tool = getToolByRoute("/mute-video");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="mute-video" />
		</ToolLayout>
	);
}
