import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Vignette Effect",
	description: "Add a vignette to a photo. Set how dark the corners get and how much of the center stays clear, or fade the edges to white or any color. Works in batches.",
	route: "/vignette-effect",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/vignette-effect");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="vignette-effect" />
		</ToolLayout>
	);
}
