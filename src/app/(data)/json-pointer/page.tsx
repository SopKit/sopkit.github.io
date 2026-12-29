import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Pointer",
	description: "Select a value using an RFC 6901 JSON Pointer. Free JSON Pointer on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/json-pointer",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-pointer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-pointer" />
		</ToolLayout>
	);
}
