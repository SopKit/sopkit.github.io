import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Histogram",
	description: "Draw the histogram of an image for brightness, red, green and blue. Shows average, median and clipping, with counts for all 256 values as CSV.",
	route: "/image-histogram",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-histogram");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-histogram" />
		</ToolLayout>
	);
}
