import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON to SQL INSERT",
	description: "INSERT statements from an array of JSON objects. Free JSON to SQL INSERT on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-to-sql",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-to-sql");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-to-sql" />
		</ToolLayout>
	);
}
