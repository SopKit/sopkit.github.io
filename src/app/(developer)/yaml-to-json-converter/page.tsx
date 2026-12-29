import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "YAML to JSON Converter",
	description: "Convert YAML to JSON with anchors, block text and several documents. Lists values such as no and 0644 that YAML 1.1 and 1.2 read differently.",
	route: "/yaml-to-json-converter",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/yaml-to-json-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId={tool.id} />
		</ToolLayout>
	);
}
