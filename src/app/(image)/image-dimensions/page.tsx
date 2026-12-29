import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Dimensions",
	description: "Width, height, aspect ratio and megapixels. Free Image Dimensions on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/image-dimensions",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-dimensions");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-dimensions" />
		</ToolLayout>
	);
}
