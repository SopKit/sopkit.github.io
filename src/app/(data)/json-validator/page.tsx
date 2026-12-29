import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Validator",
	description: "Find syntax errors with exact line and column. Free JSON Validator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-validator",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-validator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-validator" />
		</ToolLayout>
	);
}
