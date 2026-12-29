import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Patch",
	description: "Apply RFC 6902 operations to a JSON document. Free JSON Patch on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-patch",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-patch");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-patch" />
		</ToolLayout>
	);
}
