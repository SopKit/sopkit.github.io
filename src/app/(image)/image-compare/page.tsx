import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Image Compare",
	description: "Compare two images with a slider or difference view. Free Image Compare on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
