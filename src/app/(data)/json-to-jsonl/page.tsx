import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON to JSON Lines",
	description: "Export a JSON array with one value per line. Free JSON to JSON Lines on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-to-jsonl",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-to-jsonl");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-to-jsonl" />
		</ToolLayout>
	);
}
