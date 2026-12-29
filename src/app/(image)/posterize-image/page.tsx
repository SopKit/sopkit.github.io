import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Posterize Image",
	description: "Posterize a photo to 2 to 32 levels per channel, in color or in gray steps for stencils. See how many colors to expect and save a clean PNG.",
	route: "/posterize-image",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/posterize-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="posterize-image" />
		</ToolLayout>
	);
}
