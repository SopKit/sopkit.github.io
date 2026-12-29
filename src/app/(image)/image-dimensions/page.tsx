import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Dimensions",
	description: "Check the width and height of an image in pixels, with aspect ratio, megapixels and print size at 300 DPI. Many files at once, with a CSV table.",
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
