import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Splitter",
	description: "Cut an image into a grid of up to 20 by 20 tiles. Files are named by row and column, no pixel is lost, and all tiles download as one zip.",
	route: "/image-split",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-split");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-split" />
		</ToolLayout>
	);
}
