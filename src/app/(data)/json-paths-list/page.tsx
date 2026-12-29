import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Path List",
	description: "List JSON Pointers and value types in a JSON document. Free JSON Path List on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-paths-list",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-paths-list");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-paths-list" />
		</ToolLayout>
	);
}
