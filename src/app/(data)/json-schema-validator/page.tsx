import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Schema Validator",
	description: "Check JSON data against a supplied schema. Free JSON Schema Validator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-schema-validator",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-schema-validator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-schema-validator" />
		</ToolLayout>
	);
}
