import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Bubble Text",
	description: "Ⓒⓘⓡⓒⓛⓔⓓ and squared letters. Runs locally in your browser with most tools process on-device. Fast, free, and no signup needed.",
	route: "/bubble-text",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/bubble-text");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="bubble-text" />
		</ToolLayout>
	);
}
