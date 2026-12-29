import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSV to JSON Lines",
	description: "Export one JSON object per CSV record. Free CSV to JSON Lines on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/csv-to-jsonl",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-to-jsonl");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-to-jsonl" />
		</ToolLayout>
	);
}
