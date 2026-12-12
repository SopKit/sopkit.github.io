import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "3D Model Viewer",
	description: "Preview GLB, OBJ, or STL models and inspect their geometry in your browser. Free 3D Model Viewer on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/3d-model-viewer",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/3d-model-viewer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="3d-model-viewer" />
		</ToolLayout>
	);
}
