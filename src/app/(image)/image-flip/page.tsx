import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Flipper",
	description: "Mirror an image left to right or top to bottom. Pictures open already flipped, keep their size and format, and PNG output is pixel exact.",
	route: "/image-flip",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-flip");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-flip" />
		</ToolLayout>
	);
}
