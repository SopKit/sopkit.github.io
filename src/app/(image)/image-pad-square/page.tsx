import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Pad Image to Square",
	description: "Center an image in a square without rescaling. Free Pad Image to Square on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
