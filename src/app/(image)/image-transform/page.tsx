import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Crop, Rotate and Flip Many Images",
	description: "Cut the same pixel area from many images at once, and rotate, flip or frame them in the same run. Files too small for the cut are skipped and named.",
	route: "/image-transform",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-transform");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-transform" />
		</ToolLayout>
	);
}
