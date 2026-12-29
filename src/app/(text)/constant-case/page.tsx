import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CONSTANT_CASE",
	description: "Convert text to CONSTANT_CASE. Free CONSTANT_CASE on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/constant-case",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/constant-case");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="constant-case" />
		</ToolLayout>
	);
}
