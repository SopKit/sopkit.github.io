import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "HTTPie Command Generator",
	description: "HTTPie commands for any request. Free HTTPie Command Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/httpie-generator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/httpie-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="httpie-generator" />
		</ToolLayout>
	);
}
