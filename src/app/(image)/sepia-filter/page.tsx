import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Sepia Filter",
	description: "Warm vintage brown tones. Runs locally in your browser with most tools process on-device. Fast, free, and no signup needed.",
	route: "/sepia-filter",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/sepia-filter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="sepia-filter" />
		</ToolLayout>
	);
}
