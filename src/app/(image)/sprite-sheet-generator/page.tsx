import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Sprite Sheet Generator",
	description: "Combine images into one sprite sheet and get the CSS and JSON with every position. Grid layout, original sizes kept, JSON for Phaser and PixiJS.",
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
