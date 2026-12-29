import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Repair",
	description: "Repair common JSON syntax errors and download valid JSON. Free JSON Repair on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-repair",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-repair");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-repair" />
		</ToolLayout>
	);
}
