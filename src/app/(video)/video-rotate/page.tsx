import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Rotate / Flip Video",
	description: "Turn a sideways video upright or mirror it. Free Rotate / Flip Video on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/video-rotate",
	category: "video",
});

export default function ToolPage() {
	const tool = getToolByRoute("/video-rotate");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="video-rotate" />
		</ToolLayout>
	);
}
