import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "cURL Generator",
	description: "Build a cURL command from a request form. Free cURL Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/curl-generator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/curl-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="curl-generator" />
		</ToolLayout>
	);
}
