import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Compare",
	description: "Compare two images with a slider, side by side or as a difference map. Counts changed pixels and shows where they are, with a setting for JPG noise.",
	route: "/image-compare",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-compare");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-compare" />
		</ToolLayout>
	);
}
