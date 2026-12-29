import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Golden Ratio Calculator",
	description: "Split any length by the golden ratio 1.618, from the whole or from either part. Get the drawing, a golden rectangle, a series of sizes and a CSS line.",
	route: "/golden-ratio",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/golden-ratio");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="golden-ratio" />
		</ToolLayout>
	);
}
