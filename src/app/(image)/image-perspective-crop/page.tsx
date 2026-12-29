import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Document Perspective Crop",
	description: "Straighten a photo of a document using its four corner coordinates. Free Document Perspective Crop on SopKit. Runs locally in your browser, no signup.",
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
