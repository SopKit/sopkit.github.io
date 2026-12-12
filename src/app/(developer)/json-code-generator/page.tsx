import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON to Code Generator",
	description: "Generate typed models in ten languages from sample JSON. Free JSON to Code Generator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/json-code-generator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-code-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-code-generator" />
		</ToolLayout>
	);
}
