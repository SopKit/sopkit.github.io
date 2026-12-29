import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "3D Model Viewer",
	description: "Open GLB, glTF, STL, OBJ, PLY and 3MF files in the browser. Turn the model, play animations, and read its size, surface area, volume and triangles.",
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
