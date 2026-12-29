import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Lines to JSON",
	description: "Convert JSONL or NDJSON into a JSON array. Free JSON Lines to JSON on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/jsonl-to-json",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/jsonl-to-json");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="jsonl-to-json" />
		</ToolLayout>
	);
}
