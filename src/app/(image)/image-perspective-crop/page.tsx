import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Perspective Crop",
	description: "Straighten a photo taken at an angle by marking four corners. For signs, art, screens and whiteboards, with fixed ratios. Flat objects only, up to 4,096 px.",
	route: "/image-perspective-crop",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-perspective-crop");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-perspective-crop" />
		</ToolLayout>
	);
}
