import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Noise Texture Generator",
	description: "Grainy textures as PNG. Free Noise Texture Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/noise-texture-generator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/noise-texture-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="noise-texture-generator" />
		</ToolLayout>
	);
}
