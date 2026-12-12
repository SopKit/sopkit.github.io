import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Redactor",
	description: "Replace values by JSON Pointer or exact property name without changing other values. Runs locally in your browser with most tools process on-device.",
	route: "/json-redactor",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-redactor");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-redactor" />
		</ToolLayout>
	);
}
