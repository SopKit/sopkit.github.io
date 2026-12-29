import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Layer Editor",
	description: "Stack images or open a raster PSD, edit layers and masks, then export PNG or PSD. Free Image Layer Editor on SopKit. Runs locally in your browser, no signup.",
	route: "/image-layer-editor",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-layer-editor");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-layer-editor" />
		</ToolLayout>
	);
}
