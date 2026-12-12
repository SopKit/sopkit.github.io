import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "snake_case",
	description: "Convert text to snake_case. Runs locally in your browser with most tools process on-device. Fast, free, and no signup needed.",
	route: "/snake-case",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/snake-case");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="snake-case" />
		</ToolLayout>
	);
}
