import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Pad Image to Square",
	description: "Turn any photo into a square without cropping. The added space can be transparent, a color or a blurred copy, and the photo keeps its full size.",
	route: "/image-pad-square",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-pad-square");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-pad-square" />
		</ToolLayout>
	);
}
