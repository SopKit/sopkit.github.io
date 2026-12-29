import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Threshold (Pure Black and White)",
	description: "Turn an image into pure black and white with your own cutoff from 0 to 255 or an automatic one. Made for engraving, stencils, stamps and scans. Saves PNG.",
	route: "/threshold-image",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/threshold-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="threshold-image" />
		</ToolLayout>
	);
}
