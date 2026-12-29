import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "fetch() Code Generator",
	description: "JavaScript fetch code for any request. Free fetch() Code Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/fetch-generator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/fetch-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="fetch-generator" />
		</ToolLayout>
	);
}
