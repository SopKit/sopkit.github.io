import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Edge Detection",
	description: "Sobel edges: outlines of an image. Free Edge Detection on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/edge-detection",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/edge-detection");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="edge-detection" />
		</ToolLayout>
	);
}
