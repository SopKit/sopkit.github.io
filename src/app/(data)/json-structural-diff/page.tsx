import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Structural Diff",
	description: "Compare JSON values and export changes as JSON Patch. Free JSON Structural Diff on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-structural-diff",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-structural-diff");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-structural-diff" />
		</ToolLayout>
	);
}
