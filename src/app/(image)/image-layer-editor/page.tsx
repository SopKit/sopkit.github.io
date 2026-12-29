import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Layer Editor",
	description: "Open images or an 8-bit RGB PSD as layers, set position, opacity, blend mode and masks, then export a flat PNG or a PSD with its layers.",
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
