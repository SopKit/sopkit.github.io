import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON to Markdown Table",
	description: "Export an array of JSON objects as a Markdown table. Free JSON to Markdown Table on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-to-markdown-table",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-to-markdown-table");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-to-markdown-table" />
		</ToolLayout>
	);
}
