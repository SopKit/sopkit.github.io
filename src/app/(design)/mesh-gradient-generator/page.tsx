import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Mesh Gradient Generator",
	description: "Soft, blended multi-color gradients. Free Mesh Gradient Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/mesh-gradient-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/mesh-gradient-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="mesh-gradient-generator" />
		</ToolLayout>
	);
}
