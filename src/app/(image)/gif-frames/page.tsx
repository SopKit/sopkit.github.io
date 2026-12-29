import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "GIF Frame Extractor",
	description: "Split an animated GIF into PNG frames and see the delay of each in milliseconds, plus the loop count. Exports the timing as JSON. Up to 500 frames.",
	route: "/gif-frames",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/gif-frames");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="gif-frames" />
		</ToolLayout>
	);
}
