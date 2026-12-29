import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Query String Parser",
	description: "See every parameter in a URL, decoded. Free Query String Parser on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/query-string-parser",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/query-string-parser");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="query-string-parser" />
		</ToolLayout>
	);
}
