import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "GIF Generator",
	description: "Make an animated GIF from JPG, PNG or WebP pictures. Set speed, size, order and loop, with a clear or colored background. Up to 2048 px, no watermark.",
	route: "/gif-generator",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/gif-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId={tool.id} />
		</ToolLayout>
	);
}
