import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Duotone Effect",
	description: "Map shadows and highlights to two colors. Free Duotone Effect on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/duotone-generator",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/duotone-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="duotone-generator" />
		</ToolLayout>
	);
}
