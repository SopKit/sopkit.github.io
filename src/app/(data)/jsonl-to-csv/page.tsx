import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Lines to CSV",
	description: "Export JSON Lines objects as a CSV table. Free JSON Lines to CSV on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/jsonl-to-csv",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/jsonl-to-csv");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="jsonl-to-csv" />
		</ToolLayout>
	);
}
