import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Merge Patch",
	description: "Apply an RFC 7396 JSON Merge Patch. Free JSON Merge Patch on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-merge-patch",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-merge-patch");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-merge-patch" />
		</ToolLayout>
	);
}
