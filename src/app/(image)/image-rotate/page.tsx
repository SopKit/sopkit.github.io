import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Rotator",
	description: "Rotate a photo 90 or 180 degrees, or straighten it in half-degree steps. Crop or fill the empty corners and save at full size in the same format.",
	route: "/image-rotate",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-rotate");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-rotate" />
		</ToolLayout>
	);
}
