import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Sprite Sheet Generator",
	description: "Pack icons or frames into one PNG with CSS and JSON. Free Sprite Sheet Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/sprite-sheet-generator",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/sprite-sheet-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="sprite-sheet-generator" />
		</ToolLayout>
	);
}
